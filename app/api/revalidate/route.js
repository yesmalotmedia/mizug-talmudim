// רענון מיידי של כל מה שנלקח מוורדפרס (מטמון התגית "wp", ראו lib/wp.js ו-app/api/wp).
// נקרא מהעדכון הלילי של החיפוש כשמשהו השתנה, ואפשר להריץ ידנית:
//   curl -H "Authorization: Bearer $CRON_SECRET" https://www.mizug-hatalmudim.co.il/api/revalidate
// נוסף ב-2026-12-24: תיקון בוורדפרס (מאמר 1383) לא הופיע באתר יותר מיום, למרות מטמון של 10 דקות.
import { revalidateTag } from "next/cache";

export async function GET(req) {
  if (req.headers.get("authorization") !== `Bearer ${process.env.CRON_SECRET}`) {
    return Response.json({ error: "unauthorized" }, { status: 401 });
  }
  revalidateTag("wp", { expire: 0 }); // הבקשה הבאה תביא נתונים חדשים מוורדפרס
  return Response.json({ ok: true });
}
