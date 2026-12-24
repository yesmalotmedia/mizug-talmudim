// משוב מהאתר נשמר בטבלה mizug_feedback ב-Supabase (scripts/feedback/feedback.sql).
// הדפדפן שולח לכאן, והשרת כותב עם מפתח השירות. המייל (EmailJS) ממשיך להישלח מהדפדפן במקביל.
import { supabase } from "@/lib/search";

const TYPES = new Set(["bug", "idea", "content", "other"]);
const cut = (v, n) => (typeof v === "string" ? v.trim().slice(0, n) : null) || null;

export async function POST(req) {
  let b;
  try {
    b = await req.json();
  } catch {
    return Response.json({ error: "בקשה לא תקינה" }, { status: 400 });
  }
  if (b.website) return Response.json({ ok: true }); // מלכודת לבוטים
  const message = cut(b.message, 5000);
  if (!message || message.length < 3) return Response.json({ error: "ההודעה ריקה" }, { status: 400 });

  try {
    await supabase("service")("mizug_feedback", {
      method: "POST",
      headers: { Prefer: "return=minimal" },
      body: JSON.stringify({
        type: TYPES.has(b.type) ? b.type : "other",
        message,
        name: cut(b.name, 100),
        contact: cut(b.contact, 200),
        page: cut(b.page, 500),
        page_title: cut(b.pageTitle, 300),
        screen: cut(b.screen, 100),
        user_agent: cut(req.headers.get("user-agent"), 400),
      }),
    });
    return Response.json({ ok: true });
  } catch (err) {
    console.error("feedback save failed:", err.message);
    return Response.json({ error: "השמירה נכשלה" }, { status: 500 });
  }
}
