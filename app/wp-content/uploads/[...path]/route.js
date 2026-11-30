// תמונות וקבצים מוורדפרס, דרך הכתובת של האתר (ראו localizeMedia ב-lib/site.js).
// לא rewrite: rewrite מעביר את כותרות הדפדפן, ו-Cloudflare שלפני וורדפרס עונה עליהן ב-challenge (403).
// כאן השרת מבקש את הקובץ בעצמו, וה-CDN שומר אותו (קובץ שהועלה לא משתנה בכתובת שלו).
import { WP_URL } from "@/lib/site";

const TYPES = /^(image\/|application\/pdf|audio\/|video\/)/;

export async function GET(request, { params }) {
  const { path } = await params;
  if (path.some((part) => part === ".." || part.includes("/"))) return new Response("not found", { status: 404 });
  const url = `${WP_URL}/wp-content/uploads/${path.map(encodeURIComponent).join("/")}`;

  const res = await fetch(url, { cache: "no-store", signal: AbortSignal.timeout(30000) }).catch(() => null);
  const type = res?.headers.get("content-type") || "";
  if (!res?.ok || !TYPES.test(type)) {
    return new Response("not found", { status: res?.status === 404 ? 404 : 502, headers: { "Cache-Control": "no-store" } });
  }
  return new Response(res.body, {
    headers: {
      "Content-Type": type,
      ...(res.headers.get("content-length") && { "Content-Length": res.headers.get("content-length") }),
      "Cache-Control": "public, max-age=86400, s-maxage=2592000, stale-while-revalidate=2592000",
    },
  });
}
