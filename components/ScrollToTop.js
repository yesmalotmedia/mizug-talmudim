"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

// גלילה לראש הדף במעבר בין דפים באתר. לא בטעינה הראשונה של הדף: שם הדפדפן כבר במקום הנכון,
// ובקישור מהחיפוש (#:~:text=...) הוא גולל לקטע שנמצא - וגלילה לראש הייתה מבטלת את זה.
export default function ScrollToTop() {
  const pathname = usePathname();
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}
