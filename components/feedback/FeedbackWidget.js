"use client";
// משוב מתוך האתר (כמו באתר ישיבת מעלות): לשונית בצד המסך, חלון קטן.
// נשמר בטבלה mizug_feedback (app/api/feedback), ונשלח גם ב-EmailJS לאותה תיבה כמו טופס צור קשר.
// הכתובת של הדף והמכשיר נשלחים אוטומטית, כדי שאפשר יהיה לשחזר תקלה.
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import emailjs from "@emailjs/browser";
import styles from "./FeedbackWidget.module.css";

// אותם פרטים כמו בטופס צור קשר
const EMAILJS = { service: "service_oktpopo", template: "template_xaadncq", publicKey: "6nT-r6G4qY9-xawTb" };

const TYPES = [
  { value: "bug", label: "🐞 תקלה" },
  { value: "idea", label: "💡 הצעה" },
  { value: "content", label: "📝 טעות בתוכן" },
  { value: "other", label: "💬 אחר" },
];

const loadSaved = () => {
  try {
    return JSON.parse(localStorage.getItem("feedback-contact") || "{}");
  } catch {
    return {};
  }
};

export default function FeedbackWidget() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [type, setType] = useState("bug");
  const [message, setMessage] = useState("");
  const [name, setName] = useState("");
  const [contact, setContact] = useState("");
  const [status, setStatus] = useState("idle"); // idle | sending | sent | error
  const [error, setError] = useState("");
  const textRef = useRef(null);

  // כפתורים אחרים באתר (למשל הפס העליון) פותחים את החלון דרך האירוע open-feedback
  useEffect(() => {
    const onOpen = () => setOpen(true);
    window.addEventListener("open-feedback", onOpen);
    return () => window.removeEventListener("open-feedback", onOpen);
  }, []);

  useEffect(() => {
    if (!open) return;
    const saved = loadSaved();
    // השם והטלפון ששמר הלומד בפעם הקודמת (נקרא רק בדפדפן, כשהחלון נפתח)
    if (saved.name) setName(saved.name); // eslint-disable-line react-hooks/set-state-in-effect
    if (saved.contact) setContact(saved.contact);
    textRef.current?.focus();
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const close = () => {
    setOpen(false);
    if (status === "sent") {
      setStatus("idle");
      setMessage("");
    }
  };

  async function submit(e) {
    e.preventDefault();
    if (message.trim().length < 3) {
      setError("כתבו כמה מילים על מה שראיתם");
      return;
    }
    setStatus("sending");
    setError("");
    try {
      localStorage.setItem("feedback-contact", JSON.stringify({ name, contact }));
    } catch {}
    // מלכודת לבוטים: אדם לא רואה את השדה הזה
    if (e.target.website?.value) {
      setStatus("sent");
      return;
    }
    const typeLabel = TYPES.find((t) => t.value === type)?.label || type;
    const zoom = getComputedStyle(document.documentElement).getPropertyValue("--a11y-zoom").trim() || "1";
    const screen = `${window.innerWidth}x${window.innerHeight}, הגדלה ${zoom}`;
    // נשמר במסד הנתונים (app/api/feedback) ונשלח במייל, במקביל. מספיק שאחד מהם יצליח.
    const saved = fetch("/api/feedback", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type, message, name, contact, page: location.href, pageTitle: document.title, screen }),
    }).then((r) => {
      if (!r.ok) throw new Error("השמירה נכשלה");
    });
    const mailed = emailjs.send(
      EMAILJS.service,
      EMAILJS.template,
      {
        user_name: name || "(ללא שם)",
        user_email: contact || "(לא נמסר)",
        lesson_name: `משוב על האתר (${typeLabel}): ${document.title}`,
        message: `${message}\n\n---\nסוג: ${typeLabel}\nדף: ${location.href}\nמסך: ${screen}\nדפדפן: ${navigator.userAgent}`,
      },
      EMAILJS.publicKey
    );
    const results = await Promise.allSettled([saved, mailed]);
    if (results.some((r) => r.status === "fulfilled")) {
      setStatus("sent");
    } else {
      const err = results[1].reason;
      setStatus("error");
      setError(err?.text || err?.message || "השליחה נכשלה. נסו שוב בעוד רגע.");
    }
  }

  return (
    <>
      <button type="button" className={styles.tab} onClick={() => setOpen(true)} aria-haspopup="dialog">
        משוב על האתר
      </button>

      {open && (
        <div className={styles.backdrop} onMouseDown={(e) => e.target === e.currentTarget && close()}>
          <div className={styles.panel} role="dialog" aria-modal="true" aria-labelledby="feedback-title">
            <div className={styles.header}>
              <h2 id="feedback-title" className={styles.title}>
                משוב על האתר
              </h2>
              <button type="button" className={styles.close} onClick={close} aria-label="סגירה">
                ×
              </button>
            </div>

            {status === "sent" ? (
              <div className={styles.thanks} role="status">
                <p>
                  <strong>תודה רבה!</strong> המשוב התקבל.
                </p>
                <p>אפשר להמשיך לגלוש ולשלוח עוד משוב מכל דף.</p>
                <button type="button" className={styles.submit} onClick={close}>
                  סגירה
                </button>
              </div>
            ) : (
              <form onSubmit={submit} noValidate>
                <p className={styles.intro}>
                  ראיתם תקלה, טעות או רעיון לשיפור? כתבו כאן. הכתובת של הדף שאתם נמצאים בו נשלחת אוטומטית.
                </p>

                <fieldset className={styles.types}>
                  <legend>סוג המשוב</legend>
                  {TYPES.map((t) => (
                    <label key={t.value} className={styles.type}>
                      <input type="radio" name="type" value={t.value} checked={type === t.value} onChange={() => setType(t.value)} />
                      <span>{t.label}</span>
                    </label>
                  ))}
                </fieldset>

                <label className={styles.label} htmlFor="feedback-message">
                  מה ראיתם?
                </label>
                <textarea
                  id="feedback-message"
                  ref={textRef}
                  className={styles.textarea}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  maxLength={3000}
                  placeholder={type === "bug" ? "מה עשיתם, ומה קרה במקום מה שציפיתם?" : "כתבו בחופשיות"}
                />

                <div className={styles.row}>
                  <div>
                    <label className={styles.label} htmlFor="feedback-name">
                      שם <span className={styles.optional}>(לא חובה)</span>
                    </label>
                    <input id="feedback-name" className={styles.input} value={name} onChange={(e) => setName(e.target.value)} maxLength={80} autoComplete="name" />
                  </div>
                  <div>
                    <label className={styles.label} htmlFor="feedback-contact">
                      טלפון או מייל <span className={styles.optional}>(לא חובה)</span>
                    </label>
                    <input id="feedback-contact" className={styles.input} value={contact} onChange={(e) => setContact(e.target.value)} maxLength={120} dir="ltr" />
                  </div>
                </div>

                {/* מלכודת לבוטים: מוסתר מבני אדם */}
                <div className={styles.honeypot} aria-hidden="true">
                  <label>
                    אתר
                    <input name="website" tabIndex={-1} autoComplete="off" />
                  </label>
                </div>

                <p className={styles.page}>דף: <bdi dir="ltr">{typeof window !== "undefined" ? decodeURI(location.pathname) : pathname}</bdi></p>

                <div className={styles.actions}>
                  <button type="submit" className={styles.submit} disabled={status === "sending"}>
                    {status === "sending" ? "שולח…" : "שליחה"}
                  </button>
                  {error && (
                    <span className={styles.error} role="alert">
                      {error}
                    </span>
                  )}
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
}
