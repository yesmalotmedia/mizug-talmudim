"use client";
// כלי קריאה בראש דף שיעור או מאמר (כמו באתר הזוהר): גודל טקסט הלימוד (נשמר בדפדפן), ושיתוף.
// הגודל משנה את המשתנה --reading-scale, וגוף הטקסט מחושב לפיו (MemuzagArticle/LessonPage.module.css).
import { useEffect, useState } from "react";
import { READING_SCALES, loadReadingScale, saveReadingScale, isSaved, toggleSaved } from "@/lib/learning";
import styles from "./ReadingTools.module.css";

// item: { type, id, title, subtitle, href } — לכפתור "שמירה" (נשמר בדפדפן, מופיע ב"הפינה שלי")
export default function ReadingTools({ title, item }) {
  const [scale, setScale] = useState(1);
  const [saved, setSaved] = useState(false);
  const [copied, setCopied] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    setScale(loadReadingScale()); // eslint-disable-line react-hooks/set-state-in-effect
  }, []);

  useEffect(() => {
    if (item) setSaved(isSaved(item)); // eslint-disable-line react-hooks/set-state-in-effect
  }, [item?.type, item?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const index = READING_SCALES.indexOf(scale);
  const change = (step) => {
    const next = READING_SCALES[Math.max(0, Math.min(READING_SCALES.length - 1, index + step))];
    setScale(next);
    saveReadingScale(next);
  };

  const share = async () => {
    const url = window.location.href.split("#")[0];
    // בטלפון: חלון השיתוף של המכשיר (וואטסאפ, מייל...). במחשב: תפריט קטן.
    if (navigator.share) {
      try {
        await navigator.share({ title: title || document.title, url });
        return;
      } catch (err) {
        if (err?.name === "AbortError") return;
      }
    }
    setMenuOpen((o) => !o);
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href.split("#")[0]);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {}
  };

  const whatsapp = () =>
    `https://wa.me/?text=${encodeURIComponent(`${title || document.title}\n${window.location.href.split("#")[0]}`)}`;

  return (
    <div className={styles.bar}>
      <div className={styles.group} role="group" aria-label="גודל טקסט">
        <button type="button" className={styles.btn} onClick={() => change(-1)} disabled={index <= 0} aria-label="הקטנת טקסט">
          א<span className={styles.minus}>-</span>
        </button>
        <button
          type="button"
          className={`${styles.btn} ${styles.big}`}
          onClick={() => change(1)}
          disabled={index >= READING_SCALES.length - 1}
          aria-label="הגדלת טקסט"
        >
          א<span className={styles.minus}>+</span>
        </button>
      </div>

      <div className={styles.actions}>
        {item && (
          <button
            type="button"
            className={`${styles.share} ${saved ? styles.saved : ""}`}
            onClick={() => setSaved(toggleSaved(item))}
            aria-pressed={saved}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill={saved ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
            </svg>
            {saved ? "נשמר" : "שמירה"}
          </button>
        )}
      <div className={styles.shareWrap}>
        <button type="button" className={styles.share} onClick={share} aria-expanded={menuOpen}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <circle cx="18" cy="5" r="3" />
            <circle cx="6" cy="12" r="3" />
            <circle cx="18" cy="19" r="3" />
            <path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4" />
          </svg>
          שיתוף
        </button>
        {menuOpen && (
          <div className={styles.menu}>
            <a href={whatsapp()} target="_blank" rel="noopener noreferrer" onClick={() => setMenuOpen(false)}>
              וואטסאפ
            </a>
            <button type="button" onClick={copy}>
              {copied ? "הקישור הועתק ✓" : "העתקת קישור"}
            </button>
          </div>
        )}
      </div>
      </div>
    </div>
  );
}
