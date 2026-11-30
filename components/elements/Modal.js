"use client";
// "הקדשת שיעור": כפתור קטן בפינה השמאלית התחתונה, שפותח טופס קצר.
// קודם זה היה חלון שנפתח מעצמו מעל התוכן בגלילה (בטלפון כיסה חצי מסך), והטופס לא שלח כלום:
// הכפתור "חזרו אלי" היה div בלי פעולה. עכשיו הבקשה נשלחת ב-EmailJS לאותה תיבה כמו טופס צור קשר.
import React, { useEffect, useRef, useState } from "react";
import emailjs from "@emailjs/browser";
import styles from "./Modal.module.css";

const EMAILJS = { service: "service_oktpopo", template: "template_xaadncq", publicKey: "6nT-r6G4qY9-xawTb" };

export default function Modal() {
  const [open, setOpen] = useState(false);
  const [status, setStatus] = useState("idle"); // idle | sending | sent | error
  const [error, setError] = useState("");
  const firstRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    firstRef.current?.focus();
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  async function submit(e) {
    e.preventDefault();
    const form = e.currentTarget;
    const name = form.fullname.value.trim(); // לא form.name: זה השם של הטופס עצמו
    const phone = form.phone.value.trim();
    const text = form.dedication.value.trim();
    if (!name || phone.replace(/\D/g, "").length < 9) {
      setError("נא למלא שם ומספר טלפון");
      return;
    }
    if (form.website.value) return setStatus("sent"); // מלכודת לבוטים
    setStatus("sending");
    setError("");
    try {
      await emailjs.send(
        EMAILJS.service,
        EMAILJS.template,
        {
          user_name: name,
          user_email: phone,
          lesson_name: "בקשה להקדשת שיעור",
          message: `בקשה להקדשת שיעור / הנצחה\nשם: ${name}\nטלפון: ${phone}\n${text ? `נוסח ההקדשה: ${text}\n` : ""}\nנשלח מהדף: ${location.href}`,
        },
        EMAILJS.publicKey
      );
      setStatus("sent");
    } catch (err) {
      setStatus("error");
      setError(err?.text || "השליחה נכשלה. נסו שוב, או התקשרו 052-6146659.");
    }
  }

  return (
    <>
      <button type="button" className={styles.trigger} onClick={() => setOpen(true)} aria-haspopup="dialog">
        <span aria-hidden="true">🕯️</span> הקדשת שיעור
      </button>

      {open && (
        <div className={styles.backdrop} onMouseDown={(e) => e.target === e.currentTarget && setOpen(false)}>
          <div className={styles.panel} role="dialog" aria-modal="true" aria-labelledby="dedication-title">
            <button type="button" className={styles.close} onClick={() => setOpen(false)} aria-label="סגירה">
              ×
            </button>
            <h2 id="dedication-title" className={styles.title}>
              רוצים להקדיש שיעור? להנציח?
            </h2>

            {status === "sent" ? (
              <div className={styles.thanks} role="status">
                <p>
                  <strong>תודה רבה!</strong> הבקשה התקבלה, ונחזור אליכם בהקדם.
                </p>
                <button type="button" className={styles.submit} onClick={() => setOpen(false)}>
                  סגירה
                </button>
              </div>
            ) : (
              <form onSubmit={submit} noValidate>
                <p className={styles.intro}>השאירו פרטים ונחזור אליכם לתאם את ההקדשה.</p>
                <label className={styles.label} htmlFor="ded-name">
                  שם
                </label>
                <input id="ded-name" name="fullname" ref={firstRef} className={styles.input} autoComplete="name" maxLength={80} />
                <label className={styles.label} htmlFor="ded-phone">
                  טלפון
                </label>
                <input id="ded-phone" name="phone" type="tel" dir="ltr" className={styles.input} autoComplete="tel" maxLength={20} />
                <label className={styles.label} htmlFor="ded-text">
                  נוסח ההקדשה <span className={styles.optional}>(לא חובה)</span>
                </label>
                <input
                  id="ded-text"
                  name="dedication"
                  className={styles.input}
                  maxLength={200}
                  placeholder="לעילוי נשמת / לרפואת / להצלחת..."
                />
                <input name="website" className={styles.honeypot} tabIndex={-1} autoComplete="off" aria-hidden="true" />
                <button type="submit" className={styles.submit} disabled={status === "sending"}>
                  {status === "sending" ? "שולח…" : "חזרו אלי"}
                </button>
                {error && (
                  <p className={styles.error} role="alert">
                    {error}
                  </p>
                )}
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
}
