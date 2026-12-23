"use client";
// דף החיפוש החכם. החיפוש עצמו בשרת (app/api/search); כאן תיבת החיפוש, סינון והתוצאות.
// החיפוש נשמר בכתובת (?q=), כך שאפשר לשתף אותו ולחזור אליו.
import { useEffect, useState } from "react";
import styles from "./SearchPage.module.css";

const EXAMPLES = ["מחלוקת הבבלי והירושלמי בעירוב חצרות", "זמן קריאת שמע של ערבית", "ברכות ב ע\"א", "הבדלה על הכוס"];
const KINDS = [
  { value: "", label: "הכל" },
  { value: "memuzag", label: "התלמוד הממוזג" },
  { value: "lesson", label: "שיעורים" },
];

const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// מילות החיפוש מודגשות בקטע
function Highlight({ text, terms }) {
  const list = (terms || []).filter((t) => t.length > 1);
  if (!list.length) return text;
  const re = new RegExp(`(${list.map(escape).join("|")})`, "g");
  return text.split(re).map((part, i) => (i % 2 ? <mark key={i}>{part}</mark> : part));
}

export default function SearchPage() {
  const [q, setQ] = useState("");
  const [kind, setKind] = useState("");
  const [state, setState] = useState({ loading: false, data: null, error: "" });

  async function run(query = q, k = kind) {
    const text = query.trim();
    if (text.length < 2) return;
    setQ(text);
    setState({ loading: true, data: null, error: "" });
    const params = new URLSearchParams({ q: text, ...(k ? { kind: k } : {}) });
    window.history.replaceState(null, "", `/Search?${params}`);
    try {
      const r = await fetch(`/api/search?${params}`);
      const data = await r.json();
      setState({ loading: false, data, error: data.error || "" });
    } catch {
      setState({ loading: false, data: null, error: "החיפוש נכשל, נסו שוב" });
    }
  }

  // חיפוש מהכתובת (/Search?q=...)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const fromUrl = params.get("q");
    const k = params.get("kind") || "";
    if (fromUrl) {
      setKind(k);
      run(fromUrl, k);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const data = state.data;
  const nothing = data && !data.results?.length && !data.direct?.length && !state.error;

  return (
    <div className={styles.page}>
      <h1 className={styles.title}>חיפוש</h1>
      <p className={styles.lead}>
        כתבו נושא, שאלה או מקום בש"ס, ונמצא את המאמרים והשיעורים שעוסקים בזה, גם כשהמילים שם אחרות.
      </p>

      <form
        className={styles.form}
        role="search"
        onSubmit={(e) => {
          e.preventDefault();
          run();
        }}
      >
        <input
          className={styles.input}
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="למשל: מחלוקת הבבלי והירושלמי בעירוב"
          aria-label="מה לחפש"
          enterKeyHint="search"
        />
        <button type="submit" className={styles.button} disabled={state.loading}>
          {state.loading ? "מחפש…" : "חיפוש"}
        </button>
      </form>

      <div className={styles.kinds} role="group" aria-label="איפה לחפש">
        {KINDS.map((k) => (
          <button
            key={k.value}
            type="button"
            className={styles.kind}
            aria-pressed={kind === k.value}
            onClick={() => {
              setKind(k.value);
              if (q.trim().length >= 2) run(q, k.value);
            }}
          >
            {k.label}
          </button>
        ))}
      </div>

      {!data && !state.loading && (
        <div className={styles.examples}>
          <span className={styles.examplesLabel}>אפשר לנסות:</span>
          {EXAMPLES.map((x) => (
            <button key={x} type="button" className={styles.chip} onClick={() => run(x)}>
              {x}
            </button>
          ))}
        </div>
      )}

      {state.error && <p className={styles.error}>{state.error}</p>}
      {nothing && <p className={styles.lead}>לא נמצאו תוצאות. נסו לנסח אחרת.</p>}

      {data?.direct?.length > 0 && (
        <div className={styles.direct}>
          <span className={styles.directLabel}>מעבר ישיר:</span>
          {data.direct.map((d) => (
            <a key={d.href} href={d.href} className={styles.directLink}>
              {d.label} ←
            </a>
          ))}
        </div>
      )}

      <div className={styles.results} aria-live="polite">
        {data?.results?.map((x, i) => (
          <a key={`${x.kind}-${x.id}-${i}`} href={x.href} className={styles.card}>
            <div className={styles.meta}>
              <span className={x.kind === "memuzag" ? styles.tagMemuzag : styles.tagLesson}>
                {x.kind === "memuzag" ? "התלמוד הממוזג" : x.meta?.video ? "שיעור מצולם" : "שיעור"}
              </span>
              <strong className={styles.cardTitle}>{x.title}</strong>
              {x.meta?.rabbi && <span className={styles.rabbi}>{x.meta.rabbi}</span>}
            </div>
            <p className={styles.snippet}>
              {x.before && "…"}
              <Highlight text={x.snippet} terms={data.terms} />
              {x.after && "…"}
            </p>
          </a>
        ))}
      </div>

      {data?.results?.length > 0 && (
        <p className={styles.note}>החיפוש בשלב ניסיון. התוצאות מסודרות לפי הקרבה לנושא שחיפשתם.</p>
      )}
    </div>
  );
}
