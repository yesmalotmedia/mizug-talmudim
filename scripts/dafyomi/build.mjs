// בונה את data/dafYomiYerushalmi.json: שיעור הדף היומי בירושלמי של הרב מנחם ויצמן לכל דף
// (ערוץ https://www.youtube.com/@dafyomiyerushalmi, באישורו, 2026-12-24).
//
// 1. רשימת הסרטונים בערוץ (yt-dlp, בלי מפתח):
//    yt-dlp --encoding utf-8 --flat-playlist --print-to-file "%(id)s	%(title)s" videos.tsv https://www.youtube.com/@dafyomiyerushalmi/videos
// 2. node scripts/dafyomi/build.mjs videos.tsv
//
// הכותרות: "דף יומי תלמוד ירושלמי מסכת X דף Y" (לפעמים עם "והדרן" או "- השלמה" בסוף).
import fs from "node:fs";
import { gematriyaStrToNum } from "@hebcal/core";
import { vilna, yerushalmiYomi } from "@hebcal/learning";
import { HDate, Locale } from "@hebcal/core";

const file = process.argv[2];
if (!file) throw new Error("usage: node scripts/dafyomi/build.mjs videos.tsv");

// סדר המסכתות ומספר הדפים לפי מהדורת וילנא (כמו בלוח של הדף היומי)
const order = [];
const pages = {};
const english = {}; // לקישור לספריא
let d = new HDate();
for (let i = 0; i < 1600; i++, d = d.next()) {
  const y = yerushalmiYomi(d, vilna);
  if (!y) continue;
  const name = Locale.gettext(y.name, "he-x-NoNikud");
  if (!(name in pages)) order.push(name);
  english[name] = y.name;
  pages[name] = Math.max(pages[name] || 0, y.blatt);
}
const start = order.indexOf("ברכות");
const ordered = [...order.slice(start), ...order.slice(0, start)];

const ALIAS = { נידה: "נדה" };
const RE = /^דף יומי תלמוד ירושלמי מסכת (.+?) דף ([א-ת]+)\s*(.*)$/;
const videos = Object.fromEntries(ordered.map((m) => [m, Array(pages[m]).fill(null)]));
const skipped = [];

// הרשימה מהערוץ מהחדש לישן; קוראים מהישן כדי שהשיעור הראשון לכל דף יהיה הראשי
const lines = fs.readFileSync(file, "utf8").trim().split(/\r?\n/).reverse();
for (const line of lines) {
  const [id, rawTitle = ""] = line.split("\t");
  const m = rawTitle.trim().match(RE);
  const masechet = m && (ALIAS[m[1]] || m[1]);
  const daf = m && gematriyaStrToNum(m[2]);
  if (!m || !videos[masechet] || !(daf >= 1 && daf <= pages[masechet])) {
    skipped.push(line);
    continue;
  }
  const slot = videos[masechet];
  if (!slot[daf - 1]) slot[daf - 1] = id;
  else slot[daf - 1] = [].concat(slot[daf - 1], id); // עוד שיעור לאותו דף (למשל "השלמה")
}

const missing = ordered.flatMap((m) => videos[m].flatMap((v, i) => (v ? [] : [`${m} ${i + 1}`])));
fs.writeFileSync(new URL("../../data/dafYomiYerushalmi.json", import.meta.url), JSON.stringify({ order: ordered, english, videos }) + "\n");
console.log(`masechtot: ${ordered.length}, missing: ${missing.length}${missing.length ? " (" + missing.join(", ") + ")" : ""}, skipped: ${skipped.length}`);
skipped.forEach((s) => console.log("  skipped:", s));
