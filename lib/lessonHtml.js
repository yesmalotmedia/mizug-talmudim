// הטקסט של שיעור כתוב (ACF articleContent) הודבק בדרך כלל מג'ימייל: עטיפות div עם מחלקות של ג'ימייל,
// שורות ריקות, וכוכביות בסגנון וואטסאפ (*מודגש*). כאן הוא מנוקה לקריאה (נבדק על 88 שיעורים, 2026-11-30):
// - ציטוט (blockquote) נשאר ציטוט, בלי הכוכביות שסביבו
// - *טקסט* מחוץ לציטוט הופך להדגשה
// - h1 בתוך הטקסט הופך ל-h2 (לדף כבר יש h1: כותרת השיעור)
import { plainText } from "./html";

export function formatLessonArticle(html) {
  if (!html) return "";
  return (
    String(html)
      // עטיפות של ג'ימייל: בלי המחלקות והמזהים שלהן
      .replace(/<div\b[^>]*>/g, "<div>")
      // שורות ריקות
      .replace(/<(div|p)>(\s|&nbsp;| |<br\s*\/?>)*<\/\1>/g, "")
      // כוכביות בתוך ציטוט: הציטוט כבר מודגש בעיצוב
      .replace(/<blockquote\b[^>]*>([\s\S]*?)<\/blockquote>/g, (_, inner) =>
        `<blockquote>${inner.replace(/\*([^*<>]+?)\*/g, "$1")}</blockquote>`
      )
      // *מודגש* בסגנון וואטסאפ
      .replace(/\*([^*<>\n]{1,400}?)\*/g, "<strong>$1</strong>")
      // כותרות: בלי עיצוב קבוע מוורד, ו-h1 יורד דרגה
      .replace(/<h1\b[^>]*>/g, "<h2>")
      .replace(/<\/h1>/g, "</h2>")
      .replace(/<(h[2-4])\s[^>]*>/g, "<$1>")
  );
}

// זמן קריאה בדקות (כ-180 מילים בדקה, לטקסט תורני). 0 כשאין טקסט.
export function readingMinutes(html) {
  const words = plainText(html, 1e7).split(/\s+/).filter(Boolean).length;
  return words < 40 ? 0 : Math.max(1, Math.round(words / 180));
}
