// קריאות לוורדפרס מצד השרת (דף שיעור, דף מאמר, מפת אתר). התוצאות נשמרות במטמון של נקסט.
import { WP_API, localizeMedia } from "./site";
import ExtractPostsData from "@/assets/extractPostsData";
import { parseMemuzagItem, compareMemuzag } from "@/assets/ExtractTalmudMemuzagData";
import { formatMemuzagBody } from "./memuzagHtml";
import { formatLessonArticle, readingMinutes } from "./lessonHtml";

const REVALIDATE = 600; // 10 דקות, כמו app/api/wp

// המטמון של וורדפרס (Pantheon/Cloudflare) שומר תשובות עד 7 ימים (max-age=604800), ולא תמיד מתנקה כששומרים
// שינוי (2026-12-24: הרשימה החזירה את מאמר 1383 הישן יום אחרי התיקון). לכן הכתובת מקבלת פרמטר שמתחלף
// כל 10 דקות: וורדפרס מקבל לכל היותר בקשה אחת לכתובת ב-10 דקות, ותמיד עונה מהנתונים העדכניים.
export function freshUrl(url) {
  return `${url}${url.includes("?") ? "&" : "?"}_t=${Math.floor(Date.now() / (REVALIDATE * 1000))}`;
}

// וורדפרס עונה לפעמים לאט או נכשל לרגע. ניסיון נוסף אחד אחרי חצי שנייה.
async function wpFetch(rawUrl) {
  const url = freshUrl(rawUrl);
  for (let attempt = 1; ; attempt++) {
    try {
      const res = await fetch(url, {
        next: { revalidate: REVALIDATE, tags: ["wp"] }, // "wp": רענון מיידי אחרי שינוי בוורדפרס (app/api/revalidate)
        signal: AbortSignal.timeout(20000),
      });
      if ((res.status >= 500 || res.status === 429) && attempt < 2) throw new Error(`WordPress ${res.status}`);
      return res;
    } catch (err) {
      if (attempt >= 2) throw err;
      await new Promise((r) => setTimeout(r, 500));
    }
  }
}

// כל העמודים של רשימה (100 בכל עמוד)
export async function getAll(path) {
  const sep = path.includes("?") ? "&" : "?";
  const first = await wpFetch(`${WP_API}/${path}${sep}per_page=100&page=1`);
  if (!first.ok) throw new Error(`WordPress ${first.status} for ${path}`);
  const pages = Number(first.headers.get("x-wp-totalpages")) || 1;
  const rest = await Promise.all(
    Array.from({ length: pages - 1 }, (_, i) =>
      wpFetch(`${WP_API}/${path}${sep}per_page=100&page=${i + 2}`).then((r) => (r.ok ? r.json() : []))
    )
  );
  return localizeMedia([...(await first.json()), ...rest.flat()]);
}

export async function getOne(type, id, fields) {
  if (!/^\d+$/.test(String(id))) return null;
  const res = await wpFetch(`${WP_API}/${type}/${id}${fields ? `?_fields=${fields}` : ""}`);
  if (res.status === 404 || res.status === 400) return null;
  if (!res.ok) throw new Error(`WordPress ${res.status} for ${type} ${id}`);
  return localizeMedia(await res.json());
}

export async function getRabbies() {
  return getAll("rabbies?_fields=id,name");
}

// שיעור בודד, באותה צורה ש-ExtractPostsData נותן לרשימות (כולל הטקסט המלא)
export async function getLesson(id) {
  const [post, rabbies] = await Promise.all([
    getOne("posts", id, "id,date,meta,title,rabbies,categories,acf,yoast_head_json.description"),
    getRabbies().catch(() => []),
  ]);
  if (!post) return null;
  const lesson = ExtractPostsData([post], rabbies)[0];
  return { ...lesson, article: formatLessonArticle(lesson.article), readingMinutes: readingMinutes(lesson.article) };
}

// מאמר בודד בתלמוד הממוזג, כולל body
export async function getMemuzagArticle(id) {
  const post = await getOne("memuzag", id, "id,acf,modified_gmt");
  if (!post) return null;
  const article = parseMemuzagItem(post);
  return { ...article, body: formatMemuzagBody(article.body), modified: post.modified_gmt };
}

// כל המאמרים בלי body, ממוינים (למפת האתר ולכפתורי הבא/הקודם)
export async function getMemuzagList() {
  const list = await getAll(
    "memuzag?_fields=id,modified_gmt,acf.talmud,acf.masecet,acf.perek,acf.daf,acf.page"
  );
  return list
    .map((post) => ({ ...parseMemuzagItem(post), modified: post.modified_gmt }))
    .sort(compareMemuzag);
}

export async function getLessonList() {
  return getAll("posts?_fields=id,modified_gmt");
}

export async function getNewsItem(id) {
  return getOne("news", id, "id,title,content,date,acf");
}

export async function getNewsList() {
  return getAll("news?_fields=id,modified_gmt");
}

// ---------- רשימות שנשלחות מהשרת מוכנות (components/SeedData) ----------
// אותם שדות כמו ב-app/providers.js, כדי שהרשימה מהשרת והרשימה מהדפדפן יהיו זהות
const LIST_FIELDS = "id,date,meta,title,rabbies,categories,acf.contentType,acf.url,acf.dedicatedTo,acf.audioUrl";
const isLesson = (l) => ["video", "וידאו", "audio", "text"].some((t) => (l.contentType || "").includes(t));

// כל השיעורים לרשימה של בית המדרש (בלי הטקסט המלא)
export async function getLessonsForList() {
  const [posts, rabbies] = await Promise.all([getAll(`posts?_fields=${LIST_FIELDS}`), getRabbies().catch(() => [])]);
  return ExtractPostsData(posts, rabbies).filter(isLesson);
}

// השיעור האחרון בכל אחד משלושת הסוגים בדף הבית: עיון, כללים, דף יומי (כמו ב-app/providers.js)
export async function getLatestLessons() {
  const latest = (category) =>
    wpFetch(`${WP_API}/posts?per_page=1&categories=${category}&_fields=${LIST_FIELDS}`).then((r) => (r.ok ? r.json() : []));
  const [eiun, clalim, dafYomi, rabbies] = await Promise.all([latest(19), latest(18), latest(5), getRabbies().catch(() => [])]);
  if (!eiun[0] || !clalim[0] || !dafYomi[0]) return [];
  return ExtractPostsData(localizeMedia([eiun[0], clalim[0], dafYomi[0]]), rabbies);
}
