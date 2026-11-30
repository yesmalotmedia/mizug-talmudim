"use client";
import { useEffect } from "react";
import Link from "next/link";
import styles from "./MiniPlayer.module.css";
import { usePlayer, RATES } from "./PlayerProvider";

const SLEEP_OPTIONS = [null, 15, 30, 60]; // דקות

export function formatTime(s) {
  if (!s || !isFinite(s)) return "0:00";
  s = Math.floor(s);
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = String(s % 60).padStart(2, "0");
  return h ? `${h}:${String(m).padStart(2, "0")}:${sec}` : `${m}:${sec}`;
}

export default function MiniPlayer() {
  const p = usePlayer();

  // מקום לנגן בתחתית הדף, כדי שלא יסתיר את הפוטר
  useEffect(() => {
    document.documentElement.style.setProperty("--player-h", p?.lesson ? "84px" : "0px");
  }, [p?.lesson]);

  if (!p?.lesson) return null;
  const { lesson, playing, loading, time, duration, rate, sleepLeft: sleepMinutesLeft } = p;

  const nextRate = RATES[(RATES.indexOf(rate) + 1) % RATES.length];
  const cycleSleep = () => {
    const current = sleepMinutesLeft ? SLEEP_OPTIONS.findIndex((m) => m && m >= sleepMinutesLeft) : 0;
    const next = SLEEP_OPTIONS[(Math.max(0, current) + 1) % SLEEP_OPTIONS.length];
    p.setSleepAt(next ? Date.now() + next * 60000 : null);
  };

  return (
    <section className={styles.bar} aria-label="נגן השיעורים">
      <input
        type="range"
        className={styles.progress}
        min={0}
        max={Math.max(1, Math.floor(duration))}
        value={Math.floor(time)}
        onChange={(e) => p.seek(Number(e.target.value))}
        aria-label="מיקום בשיעור"
        aria-valuetext={`${formatTime(time)} מתוך ${formatTime(duration)}`}
      />
      <div className={styles.row}>
        {lesson.thumbnail && <img className={styles.thumb} src={lesson.thumbnail} alt="" />}
        <Link href={`/BeitHamidrash/${lesson.id}`} className={styles.info}>
          <div className={styles.title}>{lesson.title}</div>
          <div className={styles.sub}>
            {lesson.rabbiName}
            {lesson.rabbiName && " · "}
            <span className={styles.time}>
              {formatTime(time)} / {formatTime(duration)}
            </span>
          </div>
        </Link>

        <div className={styles.controls}>
          <button type="button" className={`${styles.btn} ${styles.hideMobile}`} onClick={() => p.skip(15)} aria-label="קדימה 15 שניות">
            ‎+15
          </button>
          <button
            type="button"
            className={styles.playBtn}
            onClick={p.toggle}
            aria-label={playing ? "השהיה" : "הפעלה"}
          >
            {loading ? "…" : playing ? "❚❚" : "▶"}
          </button>
          <button type="button" className={styles.btn} onClick={() => p.skip(-15)} aria-label="אחורה 15 שניות">
            ‎-15
          </button>
          <button
            type="button"
            className={styles.pill}
            onClick={() => p.setRate(nextRate)}
            aria-label={`מהירות ${rate}, לחצו למהירות ${nextRate}`}
          >
            {rate}x
          </button>
          <button
            type="button"
            className={`${sleepMinutesLeft ? styles.pillActive : styles.pill} ${styles.hideMobile}`}
            onClick={cycleSleep}
            aria-label={sleepMinutesLeft ? `טיימר שינה: עוד ${sleepMinutesLeft} דקות` : "טיימר שינה כבוי"}
            title="טיימר שינה"
          >
            ☾{sleepMinutesLeft ? ` ${sleepMinutesLeft}′` : ""}
          </button>
          <button type="button" className={styles.btn} onClick={p.close} aria-label="סגירת הנגן">
            ✕
          </button>
        </div>
      </div>
    </section>
  );
}
