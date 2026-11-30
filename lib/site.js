// כתובות בסיס. NEXT_PUBLIC_ כדי שיהיו זמינות גם בדפדפן (נצרבות בזמן build).
// כשהוורדפרס יעבור לכתובת אחרת, משנים רק את NEXT_PUBLIC_WP_URL ב-Vercel ובונים מחדש.
export const WP_URL = (
  process.env.NEXT_PUBLIC_WP_URL || "https://dev-mizug-talmudim-admin.pantheonsite.io"
).replace(/\/$/, "");

// הכתובת הסופית של האתר, לגוגל (canonical, מפת אתר, robots).
export const SITE_URL = (process.env.CANONICAL_URL || "https://www.mizug-hatalmudim.co.il").replace(
  /\/$/,
  ""
);

export const WP_API = `${WP_URL}/wp-json/wp/v2`;

export const SITE_NAME = "צדקו יחדיו";
export const SITE_DESCRIPTION = "בית מדרש לאיחוד התלמודים";

// תמונת השיתוף של האתר (וואטסאפ, פייסבוק). דף שמגדיר openGraph משלו צריך לכלול אותה,
// כי נקסט מחליף את כל openGraph של ה-layout ולא ממזג.
export const OG_IMAGES = [{ url: "/main-youtube-cover.png", width: 1600, height: 900 }];

// קבצים מוורדפרס (תמונות, PDF) מוגשים דרך הכתובת של האתר עצמו: /wp-content/uploads/... → וורדפרס
// (app/wp-content/uploads). השרת של וורדפרס שולח לדפדפנים Cross-Origin-Resource-Policy
// שחוסם הצגה של התמונות שלו מאתר אחר (נבדק 2026-11-30, גם באתר הריאקט).
const UPLOADS = /https?:\/\/[^/"\s]+\/wp-content\/uploads\//g;
export function localizeMedia(data) {
  const json = JSON.stringify(data);
  if (!json || !json.includes("/wp-content/uploads/")) return data;
  const wpHost = new URL(WP_URL).host;
  return JSON.parse(
    json.replace(UPLOADS, (match) => (match.includes(`//${wpHost}/`) ? "/wp-content/uploads/" : match))
  );
}

// כתובת ה-API שהדפדפן משתמש בה (דרך השרת של האתר, עם מטמון). ראו app/api/wp.
export const BROWSER_API = "/api/wp";
