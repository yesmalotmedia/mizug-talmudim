// עדכון האינדקס של החיפוש החכם: משווה את modified_gmt בוורדפרס למה שכבר ב-Supabase,
// ומעבד מחדש רק מאמרים ושיעורים שנוספו או השתנו (ומוחק את מה שנמחק מוורדפרס).
// Vercel Cron קורא לכאן פעם ביום (vercel.json) עם Authorization: Bearer $CRON_SECRET.
// הבנייה הראשונה: אותה קריאה שוב ושוב עד ש-remaining = 0 (?limit= קובע כמה פריטים בכל קריאה).
import { revalidateTag } from "next/cache";
import { getAll, getOne, getRabbies } from "@/lib/wp";
import ExtractPostsData from "@/assets/extractPostsData";
import { formatMemuzagBody } from "@/lib/memuzagHtml";
import { formatLessonArticle } from "@/lib/lessonHtml";
import { decodeEntities } from "@/lib/html";
import { plain, htmlToLines, chunkLines, embed, supabase } from "@/lib/search";

export const dynamic = "force-dynamic";
export const maxDuration = 300;

const TIME_BUDGET = 240_000; // עוצרים לפני מגבלת הזמן של Vercel; השאר בקריאה הבאה

// כל הקטעים של מאמר בתלמוד הממוזג
const MEMUZAG_FIELDS = "id,modified_gmt,acf";
const LESSON_FIELDS = "id,date,modified_gmt,meta,title,rabbies,categories,acf";

async function memuzagChunks(id, bulk) {
  const post = bulk ? bulk.get(Number(id)) : await getOne("memuzag", id, MEMUZAG_FIELDS);
  if (!post) return null;
  const a = post.acf || {};
  const where = [a.masecet, a.daf && `דף ${a.daf}`, a.page && `עמוד ${a.page}`].filter(Boolean).join(" ");
  const title = `${where || "מאמר"}${a.talmud ? ` (${a.talmud})` : ""}`;
  const meta = { talmud: a.talmud || "", masechet: a.masecet || "", perek: a.perek || "", daf: a.daf || "", page: a.page || "" };
  const parts = chunkLines(htmlToLines(formatMemuzagBody(a.body)));
  return { modified: post.modified_gmt, title, meta, parts: parts.length ? parts : [title] };
}

// כל הקטעים של שיעור. שיעור בלי טקסט (וידאו או שמע בלבד) מקבל קטע אחד: הכותרת והרב
async function lessonChunks(id, rabbies, bulk) {
  const post = bulk ? bulk.get(Number(id)) : await getOne("posts", id, LESSON_FIELDS);
  if (!post) return null;
  const lesson = ExtractPostsData([post], rabbies)[0];
  const rabbi = lesson.rabbiName && !lesson.rabbiName.includes("חסר") ? lesson.rabbiName : "";
  const title = decodeEntities(lesson.title || "שיעור");
  const types = lesson.contentType || [];
  const meta = { rabbi, video: types.includes("video") || types.includes("וידאו"), heDate: lesson.heDate || "" };
  const parts = types.includes("text") ? chunkLines(htmlToLines(formatLessonArticle(lesson.article))) : [];
  return { modified: post.modified_gmt, title, meta, parts: parts.length ? parts : [[title, rabbi].filter(Boolean).join(" · ")] };
}

// מה כבר באינדקס: {"memuzag:696": "2026-11-30T..."}
async function indexed(db) {
  const out = {};
  for (let from = 0; ; from += 1000) {
    const rows = await db("mizug_chunks?select=kind,item_id,modified&seq=eq.0&order=id", {
      headers: { Range: `${from}-${from + 999}` },
    });
    rows.forEach((r) => (out[`${r.kind}:${r.item_id}`] = r.modified));
    if (rows.length < 1000) return out;
  }
}

export async function GET(request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return Response.json({ error: "unauthorized" }, { status: 401 });
  }
  const started = Date.now();
  const limit = Math.min(Number(new URL(request.url).searchParams.get("limit")) || 40, 400);
  const db = supabase("service");

  // פעם ביום: כל האתר מקבל מחדש את הנתונים מוורדפרס (מטמון התגית "wp"), וגם ההשוואה כאן נעשית מול נתונים טריים.
  // נוסף כי תיקון בוורדפרס לא הופיע באתר יותר מיום (מאמר 1383, 2026-12-24). רענון ידני: app/api/revalidate
  revalidateTag("wp", { expire: 0 });

  const [memuzag, posts, rabbies, have] = await Promise.all([
    getAll("memuzag?_fields=id,modified_gmt"),
    getAll("posts?_fields=id,modified_gmt"),
    getRabbies().catch(() => []),
    indexed(db),
  ]);
  const wp = {};
  memuzag.forEach((m) => (wp[`memuzag:${m.id}`] = m.modified_gmt));
  posts.forEach((p) => (wp[`lesson:${p.id}`] = p.modified_gmt));

  const todo = Object.keys(wp).filter((k) => have[k] !== wp[k]);
  const gone = Object.keys(have).filter((k) => !(k in wp));
  const del = (kind, id) => db(`mizug_chunks?kind=eq.${kind}&item_id=eq.${id}`, { method: "DELETE", headers: { Prefer: "return=minimal" } });

  for (const k of gone) await del(...k.split(":"));

  // הרבה שינויים (הבנייה הראשונה): רשימה מלאה אחת לכל סוג, במקום מאות קריאות שחוסמות את Cloudflare
  const batch = todo.slice(0, limit);
  const many = (kind) => batch.filter((k) => k.startsWith(`${kind}:`)).length > 10;
  const toMap = (list) => new Map(list.map((x) => [x.id, x]));
  const bulkMemuzag = many("memuzag") ? toMap(await getAll(`memuzag?_fields=${MEMUZAG_FIELDS}`)) : null;
  const bulkLessons = many("lesson") ? toMap(await getAll(`posts?_fields=${LESSON_FIELDS}`)) : null;

  let done = 0;
  let tokens = 0;
  const errors = [];
  for (const k of batch) {
    if (Date.now() - started > TIME_BUDGET) break;
    const [kind, id] = k.split(":");
    try {
      const item = kind === "memuzag" ? await memuzagChunks(id, bulkMemuzag) : await lessonChunks(id, rabbies, bulkLessons);
      if (!item) continue;
      const rows = [];
      for (let i = 0; i < item.parts.length; i += 32) {
        const batch = item.parts.slice(i, i + 32);
        // הכותרת נכנסת לטביעת המשמעות של כל קטע: "עירובין דף נב עמוד ב (בבלי)" עוזר לחיפוש לפי נושא ומקום
        const { vecs, tokens: t } = await embed(batch.map((p) => plain(`${item.title}\n${p}`)), "document");
        tokens += t;
        batch.forEach((text, j) =>
          rows.push({
            kind,
            item_id: Number(id),
            seq: i + j,
            title: item.title,
            meta: item.meta,
            text,
            plain: plain(`${item.title} ${text}`),
            modified: item.modified,
            embedding: JSON.stringify(vecs[j]),
          })
        );
      }
      await del(kind, id);
      for (let i = 0; i < rows.length; i += 20) {
        await db("mizug_chunks", { method: "POST", headers: { Prefer: "return=minimal" }, body: JSON.stringify(rows.slice(i, i + 20)) });
      }
      done++;
    } catch (err) {
      errors.push(`${k}: ${err.message}`);
    }
  }

  return Response.json({
    done,
    remaining: todo.length - done - errors.length,
    deleted: gone.length,
    tokens,
    errors,
    seconds: Math.round((Date.now() - started) / 1000),
  });
}
