"use client";
// "המשך מאיפה שעצרת" (כמו באתר הזוהר): הדף האחרון שהלומד פתח במכשיר הזה, עם כמה ממנו קרא.
// type: "memuzag" / "lesson" — רק מאותו סוג; בלי type — הדף האחרון מכל סוג (דף הבית).
import { useEffect, useState } from "react";
import Link from "next/link";
import { loadLastVisit } from "@/lib/learning";
import styles from "./ContinueCard.module.css";

const LABEL = { memuzag: "התלמוד הממוזג", lesson: "שיעור" };

export default function ContinueCard({ type }) {
  const [visit, setVisit] = useState(null);

  // נקרא רק בדפדפן (localStorage), ולכן אחרי הטעינה
  useEffect(() => {
    setVisit(loadLastVisit(type)); // eslint-disable-line react-hooks/set-state-in-effect
  }, [type]);

  if (!visit?.href) return null;
  const percent = Math.round((visit.progress || 0) * 100);

  return (
    <div className={styles.wrap}>
      <Link href={`${visit.href}#continue`} className={styles.card}>
        <span className={styles.icon} aria-hidden="true">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5v14z" />
            <path d="M8 7h8M8 11h6" />
          </svg>
        </span>
        <span className={styles.text}>
          <span className={styles.kicker}>
            המשך מאיפה שעצרת{!type && visit.type ? ` · ${LABEL[visit.type] || ""}` : ""}
          </span>
          <span className={styles.title}>{visit.title}</span>
          {visit.subtitle && <span className={styles.subtitle}>{visit.subtitle}</span>}
          {percent > 3 && (
            <span className={styles.progress} aria-label={`נקרא ${percent}%`}>
              <span style={{ width: `${percent}%` }} />
            </span>
          )}
        </span>
        <span className={styles.go}>להמשיך ←</span>
      </Link>
    </div>
  );
}
