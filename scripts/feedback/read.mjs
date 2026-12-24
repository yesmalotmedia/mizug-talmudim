// קריאת המשוב מהאתר (טבלה mizug_feedback). מריצים מתיקיית הפרויקט, המפתחות נקראים מ-.env.local.
//   node scripts/feedback/read.mjs                 משוב חדש (status=new)
//   node scripts/feedback/read.mjs all             הכול, 50 האחרונים
//   node scripts/feedback/read.mjs mark 12 fixed "תוקן ב-abc123"   עדכון סטטוס והערה
// סטטוסים: new | fixed (תוקן) | asked (נשאלה שאלה) | done (טופל) | ignored (לא רלוונטי/ספאם)
import fs from "fs";

const env = Object.fromEntries(
  fs.readFileSync(".env.local", "utf8").split(/\r?\n/)
    .filter((l) => l.includes("=") && !l.startsWith("#"))
    .map((l) => { const i = l.indexOf("="); return [l.slice(0, i).trim(), l.slice(i + 1).trim().replace(/^"|"$/g, "")]; })
);
const key = env.SUPABASE_SERVICE_ROLE_KEY;
const db = async (path, init = {}) => {
  const r = await fetch(`${env.SUPABASE_URL}/rest/v1/${path}`, {
    ...init,
    headers: { apikey: key, Authorization: `Bearer ${key}`, "Content-Type": "application/json", ...init.headers },
  });
  if (!r.ok) throw new Error(`Supabase ${r.status}: ${await r.text()}`);
  return r.status === 204 ? null : r.json();
};

const [cmd, id, status, ...note] = process.argv.slice(2);
if (cmd === "mark") {
  const body = { status };
  if (note.length) body.note = note.join(" ");
  const rows = await db(`mizug_feedback?id=eq.${Number(id)}`, { method: "PATCH", headers: { Prefer: "return=representation" }, body: JSON.stringify(body) });
  console.log(rows.length ? `#${id} → ${status}` : `#${id} לא נמצא`);
} else {
  const filter = cmd === "all" ? "" : "status=eq.new&";
  const rows = await db(`mizug_feedback?${filter}order=created_at.desc&limit=50`);
  if (!rows.length) console.log("אין משוב" + (cmd === "all" ? "" : " חדש"));
  for (const f of rows) {
    console.log(`#${f.id} [${f.status}] ${f.type} · ${new Date(f.created_at).toLocaleString("he-IL", { timeZone: "Asia/Jerusalem" })}`);
    console.log(`  דף: ${f.page_title || ""} ${f.page || ""}`);
    console.log(`  מאת: ${f.name || "-"} ${f.contact ? "(" + f.contact + ")" : ""} · מסך: ${f.screen || "-"}`);
    console.log(`  דפדפן: ${f.user_agent || "-"}`);
    console.log("  " + f.message.replace(/\n/g, "\n  "));
    if (f.note) console.log(`  הערה: ${f.note}`);
    console.log();
  }
}
