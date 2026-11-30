"use client";
// נשמר בדפדפן: הדף האחרון שהלומד פתח, וכמה ממנו קרא (לכרטיס "המשך מאיפה שעצרת").
// כשנכנסים מהכרטיס (#continue), הדף נגלל חזרה למקום שבו הלומד עצר.
import { useEffect } from "react";
import { saveLastVisit, saveProgress, loadLastVisit, recordHistory } from "@/lib/learning";

export default function RememberVisit({ type, id, title, subtitle, href }) {
  useEffect(() => {
    const previous = loadLastVisit(type);
    const resume =
      window.location.hash === "#continue" && previous && String(previous.id) === String(id) ? previous.progress : 0;

    const item = { type, id, title, subtitle, href };
    saveLastVisit({ ...item, progress: resume || 0 });
    recordHistory(item, resume || 0);

    // חזרה למקום (אחרי ש-ScrollToTop גלל לראש הדף והתמונות תפסו מקום)
    let timer;
    if (resume > 0.03) {
      timer = setTimeout(() => {
        const max = document.documentElement.scrollHeight - window.innerHeight;
        window.scrollTo({ top: Math.max(0, max * resume - 120), behavior: "smooth" });
        history.replaceState(null, "", window.location.pathname);
      }, 400);
    }

    let last = 0;
    const onScroll = () => {
      const now = Date.now();
      if (now - last < 800) return;
      last = now;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (max <= 0) return;
      const progress = Math.min(1, Math.round((window.scrollY / max) * 100) / 100);
      saveProgress(type, id, progress);
      recordHistory(item, progress);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      clearTimeout(timer);
      window.removeEventListener("scroll", onScroll);
    };
  }, [type, id, title, subtitle, href]);

  return null;
}
