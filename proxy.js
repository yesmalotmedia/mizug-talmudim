// 1. כתובות עם אותיות בגודל אחר (/terumot, /talmudhamemuzag/123) מופנות לכתובת הנכונה.
//    באתר הריאקט הן עבדו (react-router לא מבחין בגודל אותיות), ויש קישורים כאלה בחוץ ובאתר עצמו.
// 2. כל עוד האתר נפתח בכתובת שאינה הכתובת הסופית (למשל כתובת תצוגה של Vercel),
//    גוגל מתבקש לא לאנדקס אותו. אחרי מעבר הדומיין זה נפתח לבד.
import { NextResponse } from "next/server";

const SECTIONS = ["BeitHamidrash", "TalmudHaMemuzag", "Contact", "WhatsNew", "About", "Terumot", "Publishing", "MyCorner", "Search", "DafYomi"];
const BY_LOWER = Object.fromEntries(SECTIONS.map((s) => [s.toLowerCase(), s]));

const CANONICAL_HOST = new URL(process.env.CANONICAL_URL || "https://www.mizug-hatalmudim.co.il").hostname.replace(
  /^www\./,
  ""
);

export function proxy(request) {
  const { pathname } = request.nextUrl;
  const [, first = "", ...rest] = pathname.split("/");
  const canonical = BY_LOWER[first.toLowerCase()];
  if (canonical && canonical !== first) {
    const url = request.nextUrl.clone();
    url.pathname = ["", canonical, ...rest].join("/");
    return NextResponse.redirect(url, 301);
  }

  const response = NextResponse.next();
  const host = (request.headers.get("host") || "").split(":")[0].replace(/^www\./, "");
  if (host !== CANONICAL_HOST) response.headers.set("X-Robots-Tag", "noindex, nofollow");
  return response;
}

export const config = {
  // דפים בלבד, לא קבצים סטטיים
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\.(?:webp|png|jpe?g|gif|svg|ico|js|css|woff2?|pdf|mp3|xml|txt)$).*)"],
};
