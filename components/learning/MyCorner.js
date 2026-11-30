"use client";
// "הפינה שלי" (כמו באתר ישיבת מעלות): המשך לימוד, שמורים, היסטוריה וסיכום הלימוד.
// הכול מהדפדפן של הלומד (lib/learning.js). מאמר "נקרא" כשהלומד גלל לפחות 80% ממנו.
import { useEffect, useState } from "react";
import Link from "next/link";
import { loadHistory, loadSaved, toggleSaved, clearLearningData } from "@/lib/learning";
import ContinueCard from "./ContinueCard";
import styles from "./MyCorner.module.css";

const READ = 0.8;
const TYPE_LABEL = { memuzag: "התלמוד הממוזג", lesson: "שיעור" };

function when(ts) {
  const days = Math.floor((Date.now() - ts) / 864e5);
  if (days <= 0) return "היום";
  if (days === 1) return "אתמול";
  if (days < 7) return `לפני ${days} ימים`;
  return new Date(ts).toLocaleDateString("he-IL");
}

function Item({ item, onRemove }) {
  const pct = Math.round((item.progress || 0) * 100);
  return (
    <li className={styles.item}>
      <Link href={`${item.href}${item.progress > 0.03 && item.progress < READ ? "#continue" : ""}`} className={styles.itemLink}>
        <span className={styles.itemType}>{TYPE_LABEL[item.type] || ""}</span>
        <span className={styles.itemTitle}>{item.title}</span>
        {item.subtitle && <span className={styles.itemSub}>{item.subtitle}</span>}
        {"progress" in item && (
          <span className={styles.itemMeta}>
            {item.progress >= READ ? "✓ נקרא" : pct > 3 ? `נקרא ${pct}%` : "נפתח"} · {when(item.at)}
          </span>
        )}
      </Link>
      {onRemove && (
        <button type="button" className={styles.remove} onClick={() => onRemove(item)} aria-label={`הסרה מהשמורים: ${item.title}`}>
          ×
        </button>
      )}
    </li>
  );
}

export default function MyCorner({ memuzagTotal }) {
  const [history, setHistory] = useState(null);
  const [saved, setSaved] = useState([]);

  useEffect(() => {
    setHistory(loadHistory()); // eslint-disable-line react-hooks/set-state-in-effect
    setSaved(loadSaved());
  }, []);

  if (history === null) return <div className={styles.page} />;

  const memuzag = history.filter((x) => x.type === "memuzag");
  const memuzagRead = memuzag.filter((x) => x.progress >= READ).length;
  const lessons = history.filter((x) => x.type === "lesson");
  const empty = !history.length && !saved.length;

  return (
    <div className={styles.page}>
      <header className={styles.head}>
        <h1 className={styles.h1}>הפינה שלי</h1>
        <p className={styles.lead}>
          מה שלמדתם באתר, מה ששמרתם, ואיפה עצרתם. נשמר רק בדפדפן הזה, בלי הרשמה.
        </p>
      </header>

      {empty ? (
        <div className={styles.empty}>
          <p>עדיין אין כאן כלום. כל מאמר ושיעור שתפתחו יופיע כאן, וגם מה שתשמרו בכפתור &quot;שמירה&quot;.</p>
          <div className={styles.emptyLinks}>
            <Link href="/TalmudHaMemuzag">למפת התלמוד הממוזג</Link>
            <Link href="/BeitHamidrash">לשיעורי בית המדרש</Link>
          </div>
        </div>
      ) : (
        <>
          <div className={styles.stats}>
            <div className={styles.stat}>
              <span className={styles.statValue}>{memuzagRead}</span>
              <span className={styles.statLabel}>מאמרים בתלמוד הממוזג שקראתם</span>
              {memuzagTotal > 0 && (
                <span className={styles.bar} aria-label={`${memuzagRead} מתוך ${memuzagTotal}`}>
                  <span style={{ width: `${Math.min(100, (memuzagRead / memuzagTotal) * 100)}%` }} />
                </span>
              )}
              {memuzagTotal > 0 && <span className={styles.statNote}>מתוך {memuzagTotal}</span>}
            </div>
            <div className={styles.stat}>
              <span className={styles.statValue}>{memuzag.length}</span>
              <span className={styles.statLabel}>מאמרים שפתחתם</span>
            </div>
            <div className={styles.stat}>
              <span className={styles.statValue}>{lessons.length}</span>
              <span className={styles.statLabel}>שיעורים שפתחתם</span>
            </div>
          </div>

          <div className={styles.continue}>
            <ContinueCard />
          </div>

          {saved.length > 0 && (
            <section className={styles.section}>
              <h2 className={styles.h2}>שמורים</h2>
              <ul className={styles.list}>
                {saved.map((item) => (
                  <Item
                    key={`${item.type}-${item.id}`}
                    item={item}
                    onRemove={(it) => {
                      toggleSaved(it);
                      setSaved(loadSaved());
                    }}
                  />
                ))}
              </ul>
            </section>
          )}

          {history.length > 0 && (
            <section className={styles.section}>
              <h2 className={styles.h2}>למדתי לאחרונה</h2>
              <ul className={styles.list}>
                {history.slice(0, 40).map((item) => (
                  <Item key={`${item.type}-${item.id}`} item={item} />
                ))}
              </ul>
            </section>
          )}

          <button
            type="button"
            className={styles.clear}
            onClick={() => {
              if (window.confirm("למחוק את ההיסטוריה ואת השמורים מהדפדפן הזה?")) {
                clearLearningData();
                setHistory([]);
                setSaved([]);
              }
            }}
          >
            מחיקת ההיסטוריה והשמורים
          </button>
        </>
      )}
    </div>
  );
}
