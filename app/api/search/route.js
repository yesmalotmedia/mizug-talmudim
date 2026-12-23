// החיפוש החכם: השאלה → טביעת משמעות (Voyage) → הקטעים הקרובים במשמעות + קטעים עם המילים המדויקות (Supabase).
// כמו בחיפוש של אתר הזוהר. בנוסף: חיפוש של מקום ("ברכות ב ע"א", "שבת דף ק") מחזיר קישור ישיר למאמר.
// משתני סביבה: VOYAGE_API_KEY, SUPABASE_URL, SUPABASE_ANON_KEY (המפתח הציבורי - מורשה רק להריץ search_mizug)
import { getMemuzagList } from "@/lib/wp";
import { dafNumber } from "@/assets/ExtractTalmudMemuzagData";
import { plain, embed, supabase } from "@/lib/search";

export const dynamic = "force-dynamic";

const SNIPPET = 240;
const PER_ITEM = 2;
const MAX_RESULTS = 15;

// מילות החיפוש (בלי מילים קצרות ומילות קישור)
const STOP = new Set(["של", "על", "את", "מה", "מי", "איך", "למה", "עם", "אם", "כי", "זה", "הוא", "היא", "או", "גם", "בין", "אל", "לא"]);
const terms = (q) => [...new Set(plain(q).replace(/["'.,:;?!()]/g, " ").split(" ").filter((w) => w.length > 1 && !STOP.has(w)))];

// טקסט בלי ניקוד, ולכל תו - המקום שלו בטקסט המקורי (כדי לחתוך את הקטע מהטקסט כמו שהוא באתר)
function stripMap(text) {
  let out = "";
  const map = [];
  for (let i = 0; i < text.length; i++) {
    if (/[֑-ׇ]/.test(text[i])) continue;
    out += text[i];
    map.push(i);
  }
  return { out, map };
}

function snippet(text, words) {
  const flat = text.replace(/\s+/g, " ");
  const { out, map } = stripMap(flat);
  let at = -1;
  for (const w of words) {
    at = out.indexOf(w);
    if (at >= 0) break;
  }
  let from = at < 0 ? 0 : Math.max(0, map[at] - 70);
  if (from > 0) from = flat.indexOf(" ", from) + 1 || from; // מתחילים במילה שלמה
  let to = Math.min(flat.length, from + SNIPPET);
  if (to < flat.length) to = flat.lastIndexOf(" ", to) > from ? flat.lastIndexOf(" ", to) : to;
  return { text: flat.slice(from, to), before: from > 0, after: to < flat.length };
}

// קישור לתוך הדף: הדפדפן גולל לטקסט ומסמן אותו (Text Fragments: כרום, אדג', ספארי)
function fragment(snippetText) {
  const first = snippetText.split(" ").slice(0, 6).join(" ");
  if (first.length < 8) return "";
  const enc = encodeURIComponent(first).replace(/-/g, "%2D").replace(/,/g, "%2C").replace(/&/g, "%26");
  return `#:~:text=${enc}`;
}

// "ברכות ב ע"א", "שבת דף ק", "עירובין נב:" → מאמרים בתלמוד הממוזג על המקום הזה
async function directLinks(q) {
  const list = await getMemuzagList().catch(() => []);
  const text = plain(q);
  const names = [...new Set(list.map((a) => a.masecet).filter(Boolean))].sort((a, b) => b.length - a.length);
  const masechet = names.find((n) => text.includes(n));
  if (!masechet) return [];
  const after = text.slice(text.indexOf(masechet) + masechet.length);
  const hasDaf = /^\s*דף/.test(after);
  const rest = after.replace(/^\s*(דף|דפים)?\s*/, "");
  const m = rest.match(/^([א-ת]{1,3})(?:["']([א-ת]))?(?=["'\s.:]|$)["']?\s*(?:(?:ע"|ע'|עמוד\s*)([אב])(?=[\s"']|$)|([.:]))?/);
  if (!m) return [];
  // "נ"ב" → נב; "ק" → ק
  const daf = m[1] + (m[2] || "");
  const page = m[3] || (m[4] === "." ? "א" : m[4] === ":" ? "ב" : "");
  // "שבת על..." הוא לא דף ק: בלי "דף" ובלי עמוד, רק בחיפוש קצר (מסכת ודף בלבד)
  if (!hasDaf && !page && text.split(" ").length > 2) return [];
  if (!dafNumber(daf)) return [];
  return list
    .filter((a) => a.masecet === masechet && dafNumber(a.daf) === dafNumber(daf) && (!page || (a.page || "א") === page))
    .slice(0, 4)
    .map((a, i, all) => {
      const label = `${a.masecet} דף ${a.daf} עמוד ${a.page || "א"}${a.talmud && a.talmud !== "בבלי" ? ` (${a.talmud})` : ""}`;
      // כמה מאמרים על אותו עמוד: ממוספרים
      const same = all.filter((b) => b.daf === a.daf && b.page === a.page && b.talmud === a.talmud);
      return { href: `/TalmudHaMemuzag/${a.id}`, label: same.length > 1 ? `${label} (${same.indexOf(a) + 1})` : label };
    });
}

export async function GET(req) {
  const params = new URL(req.url).searchParams;
  const q = (params.get("q") || "").trim().slice(0, 200);
  const kind = ["memuzag", "lesson"].includes(params.get("kind")) ? params.get("kind") : null;
  if (q.length < 2) return Response.json({ results: [], direct: [] });

  const direct = await directLinks(q);
  const { VOYAGE_API_KEY, SUPABASE_URL, SUPABASE_ANON_KEY } = process.env;
  if (!VOYAGE_API_KEY || !SUPABASE_URL || !SUPABASE_ANON_KEY) {
    return Response.json({ direct, results: [], error: "החיפוש עדיין לא מוגדר" }, { status: direct.length ? 200 : 503 });
  }

  try {
    const { vecs } = await embed([plain(q)], "query");
    const db = supabase("anon");
    const exact = plain(q).replace(/^["']|["']$/g, "");
    const body = JSON.stringify({
      query_embedding: JSON.stringify(vecs[0]),
      query_text: exact.length >= 3 ? exact : "", // אינדקס המילים (trigram) עובד מ-3 תווים
      match_count: 40,
      kind_filter: kind,
    });
    // החיפוש הראשון אחרי זמן שקט יכול לחרוג ממגבלת הזמן של Supabase - ניסיון נוסף אחד (כמו בזוהר)
    let rows;
    try {
      rows = await db("rpc/search_mizug", { method: "POST", body });
    } catch {
      rows = await db("rpc/search_mizug", { method: "POST", body });
    }

    const words = terms(q);
    const per = {};
    const results = [];
    for (const r of rows) {
      const key = `${r.kind}:${r.item_id}`;
      const seen = per[key] || [];
      if (seen.length >= PER_ITEM) continue;
      const s = snippet(r.text, words);
      // קטעים חופפים (החפיפה בין חלקים, או אותו משפט בשני חלקים) - מציגים רק אחד
      const w = new Set(plain(s.text).split(/\s+/));
      if (seen.some((o) => [...w].filter((x) => o.has(x)).length > 0.5 * Math.min(w.size, o.size))) continue;
      per[key] = [...seen, w];
      const base = r.kind === "memuzag" ? `/TalmudHaMemuzag/${r.item_id}` : `/BeitHamidrash/${r.item_id}`;
      results.push({
        kind: r.kind,
        id: r.item_id,
        title: r.title,
        meta: r.meta,
        snippet: s.text,
        before: s.before,
        after: s.after,
        href: base + fragment(s.text),
        score: Math.round(r.score * 1000) / 1000,
      });
      if (results.length >= MAX_RESULTS) break;
    }
    return Response.json({ direct, results, terms: words });
  } catch (err) {
    console.error("search failed:", err.message);
    return Response.json({ direct, results: [], error: "החיפוש נכשל, נסו שוב" }, { status: direct.length ? 200 : 500 });
  }
}
