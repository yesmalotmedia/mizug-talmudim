// הטקסט של מאמר בתלמוד הממוזג מגיע מוורדפרס כ-HTML שהודבק מוורד: טבלאות השוואה עם רוחב קבוע.
// כאן כל טבלה הופכת לתצוגת השוואה: עמודה לכל מקור (בבלי, ירושלמי או מדרש), עם תווית.
// במחשב העמודות זו לצד זו, ובטלפון זו מתחת לזו (ראו MemuzagArticle.module.css).
//
// המבנה שנבדק בכל 373 המאמרים (2026-11-30):
// - בכל מאמר 1-5 טבלאות, ולפני כל טבלה <h5> עם מספר (לה, לד...).
// - בטבלה 2 עמודות. השורה הראשונה היא כותרת: "בבלי" | "ירושלמי פ"א ה"א" (או מדרש: "בראשית רבה יט, ג").
// - לפעמים שורה של תא אחד: מקור נוסף ("בבלי סוטה ל ע"ב") או המשך.
// טבלה במבנה אחר נשארת כמו שהיא.

const CELL = /<t([dh])\b[^>]*>([\s\S]*?)<\/t\1>/g;
const stripTags = (html) => String(html || "").replace(/<[^>]*>/g, "").replace(/&nbsp;/g, " ").trim();

// תווית העמודה, לשימוש כמאפיין HTML (data-label)
const attr = (s) => s.replace(/"/g, "&quot;");

function sourceKind(label, index) {
  if (/^ירושלמי|^ירו['׳]/.test(label)) return "yerushalmi";
  if (/^בבלי/.test(label)) return "bavli";
  return index === 0 ? "bavli" : "midrash";
}

// תוכן תא שמתחיל בטקסט ומכיל </p>: וורד השאיר פסקה פתוחה, והדפדפן היה יוצר פסקה ריקה
function cellContent(html) {
  const trimmed = html.trim();
  if (trimmed.includes("</p>") && !/^<p[\s>]/.test(trimmed)) return `<p>${trimmed}`;
  return trimmed;
}

function convertTable(tableHtml, inner) {
  const rows = (inner.match(/<tr\b[^>]*>[\s\S]*?<\/tr>/g) || []).map((row) =>
    [...row.matchAll(CELL)].map((m) => m[2])
  );
  if (!rows.length || rows.some((cells) => cells.length > 2 || cells.length === 0)) return tableHtml;

  // שורת הכותרת: שני תאים קצרים, הראשון מתחיל ב"בבלי"
  const first = rows[0];
  const isHeader =
    first.length === 2 && first.every((c) => stripTags(c).length <= 70) && /^בבלי/.test(stripTags(first[0]));
  const labels = isHeader ? first.map(stripTags) : ["בבלי", "ירושלמי"];
  const kinds = labels.map(sourceKind);
  const body = isHeader ? rows.slice(1) : rows;

  const head = `<div class="mz-row mz-head">${labels
    .map((label, i) => `<div class="mz-cell mz-${kinds[i]}"><span class="mz-label">${label}</span></div>`)
    .join("")}</div>`;

  const rowsHtml = body
    .map((cells) => {
      if (cells.length === 1) {
        const text = stripTags(cells[0]);
        // תא בודד וקצר = כותרת של מקור נוסף ("בבלי סוטה ל ע"ב"); ארוך = טקסט לכל הרוחב
        if (text.length <= 70 && !/[.?!:]$/.test(text)) {
          return `<div class="mz-row mz-wide"><div class="mz-sublabel">${text}</div></div>`;
        }
        return `<div class="mz-row mz-wide"><div class="mz-cell">${cellContent(cells[0])}</div></div>`;
      }
      return `<div class="mz-row">${cells
        .map(
          (c, i) =>
            `<div class="mz-cell mz-${kinds[i]}" data-label="${attr(labels[i])}">${cellContent(c)}</div>`
        )
        .join("")}</div>`;
    })
    .join("");

  return `<div class="mz-parallel">${head}${rowsHtml}</div>`;
}

export function formatMemuzagBody(html) {
  if (!html) return "";
  return (
    html
      .replace(/<table\b[^>]*>([\s\S]*?)<\/table>/g, (table, inner) => convertTable(table, inner))
      // המספר שלפני כל טבלה
      .replace(/<h5\b[^>]*>([\s\S]*?)<\/h5>/g, (_, n) => `<div class="mz-num"><span>${stripTags(n)}</span></div>`)
      // פסקאות ריקות שוורד משאיר (&nbsp;)
      .replace(/<p>(\s|&nbsp;| )*<\/p>/g, "")
  );
}
