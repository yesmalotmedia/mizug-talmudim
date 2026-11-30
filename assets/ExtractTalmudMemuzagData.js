// סדר המסכתות בש"ס, למיון. מסכת שאינה ברשימה באה בסוף.
const MASECHTOT = [
  "ברכות", "פאה", "דמאי", "כלאים", "שביעית", "תרומות", "מעשרות", "מעשר שני", "חלה", "ערלה", "ביכורים",
  "שבת", "עירובין", "פסחים", "שקלים", "יומא", "סוכה", "ביצה", "ראש השנה", "תענית", "מגילה", "מועד קטן", "חגיגה",
  "יבמות", "כתובות", "נדרים", "נזיר", "סוטה", "גיטין", "קידושין",
  "בבא קמא", "בבא מציעא", "בבא בתרא", "סנהדרין", "מכות", "שבועות", "עבודה זרה", "הוריות",
  "זבחים", "מנחות", "חולין", "בכורות", "ערכין", "תמורה", "כריתות", "מעילה", "תמיד", "נדה",
];

const GEMATRIA = { א: 1, ב: 2, ג: 3, ד: 4, ה: 5, ו: 6, ז: 7, ח: 8, ט: 9, י: 10, כ: 20, ך: 20, ל: 30, מ: 40, ם: 40, נ: 50, ן: 50, ס: 60, ע: 70, פ: 80, ף: 80, צ: 90, ץ: 90, ק: 100, ר: 200, ש: 300, ת: 400 };

// "לה" -> 35. הדפים שמורים באותיות, ולכן מיון רגיל של מחרוזות שם את טו לפני י.
export function dafNumber(daf) {
  const s = String(daf || "").trim();
  if (/^\d+$/.test(s)) return Number(s);
  return [...s].reduce((sum, ch) => sum + (GEMATRIA[ch] || 0), 0);
}

const masechetIndex = (name) => {
  const i = MASECHTOT.indexOf(String(name || "").trim());
  return i === -1 ? MASECHTOT.length : i;
};
const amudIndex = (page) => (String(page || "").trim() === "ב" ? 2 : 1);

// מיון: תלמוד (בבלי ואז ירושלמי), מסכת לפי סדר הש"ס, דף, עמוד
export function compareMemuzag(a, b) {
  return (
    (a.talmud === "ירושלמי") - (b.talmud === "ירושלמי") ||
    masechetIndex(a.masecet) - masechetIndex(b.masecet) ||
    dafNumber(a.daf) - dafNumber(b.daf) ||
    amudIndex(a.page) - amudIndex(b.page) ||
    a.id - b.id
  );
}

export function parseMemuzagItem(post) {
  return {
    talmud: post?.acf?.talmud,
    masecet: post?.acf?.masecet,
    id: post?.id,
    perek: post?.acf?.perek,
    daf: post?.acf?.daf,
    page: post?.acf?.page,
    body: post?.acf?.body, // נטען רק בדף המאמר עצמו
  };
}

const ExtractTalmudMemuzagData = (data) => data.map(parseMemuzagItem).sort(compareMemuzag);

export default ExtractTalmudMemuzagData;
