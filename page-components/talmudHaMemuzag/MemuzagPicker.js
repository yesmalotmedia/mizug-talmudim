"use client";
// בחירה מהירה בראש עמוד התלמוד הממוזג: מסכת ← דף ← עמוד, ופתיחת המאמר.
// מוצגות רק אפשרויות שיש עליהן מאמר. המפה (MemuzagMap) נשארת מתחת, לדפדוף ולגוגל.
// הרשימה כבר ממוינת (compareMemuzag), כך שהסדר בכל סלקט הוא סדר הש"ס.
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import styles from "./MemuzagPicker.module.css";

const keyOf = (a) => `${a.talmud || "בבלי"}|${a.masecet || "אחר"}`;

export default function MemuzagPicker({ items }) {
  const router = useRouter();
  const [masechet, setMasechet] = useState("");
  const [daf, setDaf] = useState("");
  const [amud, setAmud] = useState("");

  const masechtot = useMemo(() => {
    const map = new Map();
    for (const a of items) {
      const k = keyOf(a);
      if (!map.has(k)) map.set(k, []);
      map.get(k).push(a);
    }
    return [...map].map(([k, articles]) => {
      const [talmud, name] = k.split("|");
      const label = name === "אחר" ? "מאמרים נוספים" : name + (talmud !== "בבלי" ? ` (${talmud})` : "");
      return { key: k, label, articles };
    });
  }, [items]);

  const articles = masechtot.find((m) => m.key === masechet)?.articles || [];
  const dapim = [...new Set(articles.map((a) => a.daf || ""))];
  const onDaf = articles.filter((a) => (a.daf || "") === daf);
  const amudim = [...new Set(onDaf.map((a) => a.page || "א"))];
  const target = onDaf.find((a) => (a.page || "א") === amud);

  const go = (article) => article && router.push(`/TalmudHaMemuzag/${article.id}`);

  const pickMasechet = (value) => {
    setMasechet(value);
    setDaf("");
    setAmud("");
  };
  const pickDaf = (value) => {
    setDaf(value);
    // עמוד אחד בלבד בדף: בוחרים אותו מיד
    const pages = [...new Set(articles.filter((a) => (a.daf || "") === value).map((a) => a.page || "א"))];
    setAmud(pages.length === 1 ? pages[0] : "");
  };

  return (
    <form
      className={styles.bar}
      aria-label="מעבר מהיר למאמר"
      onSubmit={(e) => {
        e.preventDefault();
        go(target);
      }}
    >
      <span className={styles.label}>מעבר מהיר</span>
      <select
        className={styles.select}
        value={masechet}
        onChange={(e) => pickMasechet(e.target.value)}
        aria-label="מסכת"
      >
        <option value="">מסכת</option>
        {masechtot.map((m) => (
          <option key={m.key} value={m.key}>
            {m.label}
          </option>
        ))}
      </select>
      <select
        className={styles.select}
        value={daf}
        onChange={(e) => pickDaf(e.target.value)}
        disabled={!masechet}
        aria-label="דף"
      >
        <option value="">דף</option>
        {dapim.map((d) => (
          <option key={d} value={d}>
            {d ? `דף ${d}` : "בלי דף"}
          </option>
        ))}
      </select>
      <select
        className={styles.select}
        value={amud}
        onChange={(e) => setAmud(e.target.value)}
        disabled={!daf}
        aria-label="עמוד"
      >
        <option value="">עמוד</option>
        {amudim.map((p) => (
          <option key={p} value={p}>
            עמוד {p}
          </option>
        ))}
      </select>
      <button type="submit" className={styles.go} disabled={!target}>
        פתח
      </button>
    </form>
  );
}
