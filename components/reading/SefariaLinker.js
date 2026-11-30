"use client";
// מקורות חיים: הסקריפט של ספריא מזהה הפניות בטקסט ("פסחים סו ע"א", "בראשית א, א")
// והופך אותן לקישורים עם חלון של לשון המקור. https://developers.sefaria.org/docs/linker-v3
import { useEffect } from "react";
import Script from "next/script";

const OPTIONS = {
  mode: "popup-click",
  contentLang: "hebrew",
  interfaceLang: "hebrew",
  hidePopupsOnMobile: false,
  // false: הסקריפט לא עוקב אחרי שינויים בדף. כשעקב, הוא שינה טקסט שריאקט מנהל והדף קרס
  // ("insertBefore ... not a child of this node"). תוכן שנוסף אחר כך נסרק דרך relinkSefaria.
  dynamic: false,
  // רק תוכן השיעור, לא תפריטים, כפתורים או הנגן.
  // [data-sefaria-skip]: תוכן שריאקט מעדכן (דף המקורות, התמלול). הסקריפט משנה את הטקסט שם, ואז ריאקט קורס
  // ("insertBefore ... not a child of this node"). בדף המקורות יש ממילא קישורים לספריא.
  excludeFromLinking:
    "header, nav, footer, button, form, [role='dialog'], [aria-label='נגן השיעורים'], [data-sefaria-skip], [data-sefaria-skip] *",
};

// לקרוא אחרי שתוכן חדש נוסף לדף (למשל סיכום שנטען)
export function relinkSefaria() {
  try {
    window.sefaria?.link(OPTIONS);
  } catch {}
}

// הועתק מאתר ישיבת מעלות. כאן הוא רץ בדפי מאמר ושיעור; הטקסט שם מגיע מוורדפרס כ-HTML שריאקט לא מנהל.
export default function SefariaLinker({ lessonId }) {
  // מעבר לשיעור אחר בלי טעינת דף: סורקים שוב
  useEffect(() => {
    const id = setTimeout(relinkSefaria, 300);
    return () => clearTimeout(id);
  }, [lessonId]);

  return (
    <Script
      src="https://www.sefaria.org/linker.v3.js"
      strategy="lazyOnload"
      charSet="utf-8"
      onReady={relinkSefaria}
    />
  );
}
