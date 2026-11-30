"use client";
// כפתור האזנה בדף שיעור (לפי אתר ישיבת מעלות): מפעיל את הנגן הקבוע בתחתית המסך,
// שממשיך לנגן גם במעבר בין דפים, וממשיך מהנקודה שבה הלומד עצר.
import { useEffect, useState } from "react";
import { usePlayer } from "./PlayerProvider";
import { formatTime } from "./MiniPlayer";
import { getListening, LISTENING_EVENT } from "@/lib/learning";

export default function ListenButton({ lesson, label = "האזנה לשיעור" }) {
  const p = usePlayer();
  const [saved, setSaved] = useState(null);

  useEffect(() => {
    const load = () => setSaved(getListening(lesson.id));
    load();
    window.addEventListener(LISTENING_EVENT, load);
    return () => window.removeEventListener(LISTENING_EVENT, load);
  }, [lesson.id]);

  const isCurrent = p?.lesson?.id === lesson.id;
  const isPlaying = isCurrent && p.playing;
  const text = isPlaying
    ? "השהיה"
    : isCurrent
      ? "המשך האזנה"
      : saved?.t > 30
        ? `המשך מ-${formatTime(saved.t)}`
        : saved?.done
          ? "האזנה חוזרת"
          : label;

  return (
    <button
      type="button"
      onClick={() => (isCurrent ? p.toggle() : p.play(lesson))}
      aria-pressed={isPlaying}
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 10,
        padding: "11px 22px",
        borderRadius: 999,
        border: "none",
        background: "#0053a0",
        color: "#ffffff",
        font: "inherit",
        fontSize: "1rem",
        fontWeight: 500,
        cursor: "pointer",
        boxShadow: "0 6px 18px rgba(0, 53, 110, 0.25)",
      }}
    >
      <span aria-hidden="true" style={{ color: "#ffcf4a", fontSize: "1.1rem" }}>
        {isPlaying ? "❚❚" : "▶"}
      </span>
      {text}
      {saved?.done && !isCurrent && <span style={{ fontSize: "0.85rem", opacity: 0.85 }}>✓</span>}
    </button>
  );
}
