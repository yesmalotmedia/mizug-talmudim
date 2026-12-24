// הדפדפן לא פונה לוורדפרס ישירות, אלא לכאן: /api/wp/posts?... → וורדפרס, עם מטמון של 10 דקות.
// הסיבה: Cloudflare שלפני וורדפרס חוסם בקשות רבות מאותה כתובת (429, challenge), ואז האתר
// נשאר ריק. כך כל הגולשים מקבלים עותק אחד מהמטמון, ולוורדפרס מגיעות בקשות בודדות.
import { WP_API, localizeMedia } from "@/lib/site";
import { freshUrl } from "@/lib/wp";

export const revalidate = 600;

// רק סוגי התוכן שהאתר מציג, לקריאה בלבד
const ALLOWED = new Set(["posts", "categories", "rabbies", "dedications", "news", "publish", "memuzag"]);
const PASS_HEADERS = ["x-wp-total", "x-wp-totalpages"];

export async function GET(request, { params }) {
  const { path } = await params;
  if (!ALLOWED.has(path[0]) || path.length > 2) return Response.json({ error: "not found" }, { status: 404 });

  const url = freshUrl(`${WP_API}/${path.map(encodeURIComponent).join("/")}${request.nextUrl.search}`); // ראו lib/wp.js
  let res = await fetch(url, { next: { revalidate, tags: ["wp"] }, signal: AbortSignal.timeout(20000) }).catch(() => null);
  // תשובת שגיאה לא נשארת במטמון: ניסיון נוסף אחד, בלי מטמון
  if (!res?.ok) res = await fetch(url, { cache: "no-store", signal: AbortSignal.timeout(20000) }).catch(() => null);
  if (!res?.ok) {
    return Response.json({ error: "WordPress unavailable" }, { status: 502, headers: { "Cache-Control": "no-store" } });
  }

  const headers = { "Cache-Control": `public, s-maxage=${revalidate}, stale-while-revalidate=86400` };
  for (const h of PASS_HEADERS) if (res.headers.get(h)) headers[h] = res.headers.get(h);
  return Response.json(localizeMedia(await res.json()), { headers });
}
