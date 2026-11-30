"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import styles from "./AccessibilityMenu.module.css";
import { DEFAULTS, TEXT_SIZES, applySettings, loadSettings, saveSettings } from "./a11ySettings";

// כל מה שמופיע בהצהרת הנגישות (app/accessibility) חייב להיות כאן.
const OPTIONS = [
  { key: "invert", label: "ניגודיות הפוכה", icon: "⇄" },
  { key: "grayscale", label: "גווני אפור", icon: "▦" },
  { key: "links", label: "הדגשת קישורים", icon: "🔗" },
  { key: "readableFont", label: "גופן קריא", icon: "Aa" },
  { key: "reduceMotion", label: "עצירת אנימציות", icon: "⏸" },
];

function AccessibilityIcon() {
  return (
    <svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <circle cx="12" cy="4" r="2" />
      <path d="M20 8.5c0 .6-.4 1-1 1.1l-4.5.6v3.3l1.9 6.3a1 1 0 1 1-1.9.6L12.8 15h-1.6l-1.7 5.4a1 1 0 1 1-1.9-.6l1.9-6.3v-3.3L5 9.6a1 1 0 1 1 .2-2l4.5.6h4.6l4.5-.6c.6-.1 1.2.4 1.2.9z" />
    </svg>
  );
}

export default function AccessibilityMenu() {
  const [open, setOpen] = useState(false);
  const [settings, setSettings] = useState(DEFAULTS);
  const panelRef = useRef(null);
  const triggerRef = useRef(null);

  // ההגדרות כבר הוחלו ב-<head>; כאן רק מסנכרנים את מצב הכפתורים
  useEffect(() => {
    setSettings(loadSettings()); // eslint-disable-line react-hooks/set-state-in-effect
  }, []);

  const update = (patch) => {
    const next = { ...settings, ...patch };
    setSettings(next);
    applySettings(next);
    saveSettings(next);
  };

  useEffect(() => {
    if (!open) return;
    panelRef.current?.querySelector("button")?.focus();
    const onKey = (e) => {
      if (e.key === "Escape") {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };
    const onClick = (e) => {
      if (!panelRef.current?.contains(e.target) && !triggerRef.current?.contains(e.target)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onClick);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onClick);
    };
  }, [open]);

  const sizeIndex = TEXT_SIZES.indexOf(settings.textSize);
  const setSize = (i) => update({ textSize: TEXT_SIZES[Math.max(0, Math.min(TEXT_SIZES.length - 1, i))] });

  const isOn = (opt) => (opt.on ? settings[opt.key] === opt.on : settings[opt.key] === true);
  const toggle = (opt) =>
    update({ [opt.key]: opt.on ? (isOn(opt) ? opt.off : opt.on) : !settings[opt.key] });

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        className={styles.trigger}
        aria-label="תפריט נגישות"
        aria-expanded={open}
        aria-controls="a11y-panel"
        onClick={() => setOpen((o) => !o)}
      >
        <AccessibilityIcon />
      </button>

      {open && (
        <div
          ref={panelRef}
          id="a11y-panel"
          className={styles.panel}
          role="dialog"
          aria-labelledby="a11y-title"
        >
          <div className={styles.header}>
            <h2 id="a11y-title" className={styles.title}>
              הגדרות נגישות
            </h2>
            <button
              type="button"
              className={styles.close}
              aria-label="סגירה"
              onClick={() => {
                setOpen(false);
                triggerRef.current?.focus();
              }}
            >
              ×
            </button>
          </div>

          <div className={styles.sizeRow}>
            <span className={styles.sizeLabel} id="a11y-size">
              גודל טקסט
            </span>
            <div className={styles.sizeButtons} role="group" aria-labelledby="a11y-size">
              <button
                type="button"
                className={styles.sizeButton}
                aria-label="הקטנת טקסט"
                disabled={sizeIndex <= 0}
                onClick={() => setSize(sizeIndex - 1)}
              >
                א-
              </button>
              <span className={styles.sizeValue} aria-live="polite">
                {Math.round(settings.textSize * 100)}%
              </span>
              <button
                type="button"
                className={styles.sizeButton}
                aria-label="הגדלת טקסט"
                disabled={sizeIndex >= TEXT_SIZES.length - 1}
                onClick={() => setSize(sizeIndex + 1)}
              >
                א+
              </button>
            </div>
          </div>

          <div className={styles.grid}>
            {OPTIONS.map((opt) => (
              <button
                key={opt.key}
                type="button"
                className={styles.option}
                aria-pressed={isOn(opt)}
                onClick={() => toggle(opt)}
              >
                <span className={styles.icon} aria-hidden="true">
                  {opt.icon}
                </span>
                {opt.label}
              </button>
            ))}
          </div>

          <div className={styles.footer}>
            <button type="button" className={styles.reset} onClick={() => update(DEFAULTS)}>
              איפוס הגדרות
            </button>
            <Link href="/accessibility" className={styles.statement} onClick={() => setOpen(false)}>
              הצהרת נגישות
            </Link>
          </div>
        </div>
      )}
    </>
  );
}
