// הדף היומי בירושלמי: הסרטון של הדף, מעבר לדף הקודם והבא, ובחירת מסכת ודף. קומפוננטת שרת;
// רק הנגן (YouTubeVideo2) רץ בדפדפן, ונטען בלחיצה.
import Link from "next/link";
import YouTubeVideo2 from "@/components/elements/youTubeVideo2";
import { DAF_YOMI_CHANNEL, MASECHTOT, dafHref, dafLabel, pagesOf, todayDaf } from "@/lib/dafYomi";
import styles from "./DafYomiPage.module.css";

const Nav = ({ to, children, className }) =>
  to ? (
    <Link className={className} href={dafHref(to[0], to[1])}>
      {children}
    </Link>
  ) : (
    <span />
  );

export default function DafYomiPage({ daf }) {
  const today = todayDaf();
  const pages = pagesOf(daf.masechet);

  return (
    <main className={styles.page}>
      <header className={styles.head}>
        <span className={styles.kicker}>דף יומי בתלמוד ירושלמי</span>
        <h1 className={styles.title}>
          {daf.label}
          {daf.isToday && <span className={styles.badge}>הדף של היום</span>}
        </h1>
        <p className={styles.lead}>שיעור מאת הרב מנחם ויצמן</p>
      </header>

      {daf.videoIds.map((id, i) => (
        <div key={id}>
          {i > 0 && <h2 className={styles.extra}>שיעור נוסף על הדף</h2>}
          <YouTubeVideo2 url={`https://www.youtube.com/watch?v=${id}`} title={`דף יומי ירושלמי ${daf.label}`} />
        </div>
      ))}

      <nav className={styles.nav} aria-label="מעבר בין דפים">
        <Nav to={daf.prev} className={styles.navLink}>
          → {daf.prev && `${daf.prev[0]} ${dafLabel(daf.prev[1])}`}
        </Nav>
        <Nav to={daf.next} className={styles.navLink}>
          {daf.next && `${daf.next[0]} ${dafLabel(daf.next[1])}`} ←
        </Nav>
      </nav>

      <div className={styles.links}>
        {!daf.isToday && today && (
          <Link className={styles.today} href="/DafYomi">
            לדף של היום: {today.masechet} {dafLabel(today.daf)}
          </Link>
        )}
        {daf.sefaria && (
          <a href={daf.sefaria} target="_blank" rel="noopener noreferrer">
            לטקסט של הדף בספריא ↗
          </a>
        )}
        <a href={DAF_YOMI_CHANNEL} target="_blank" rel="noopener noreferrer">
          לערוץ של הרב מנחם ויצמן ↗
        </a>
      </div>

      <section className={styles.picker} aria-labelledby="picker-title">
        <h2 id="picker-title" className={styles.pickerTitle}>
          בחירת מסכת ודף
        </h2>
        <div className={styles.masechtot}>
          {MASECHTOT.map((m) => (
            <Link
              key={m}
              href={dafHref(m, 1)}
              className={`${styles.chip} ${m === daf.masechet ? styles.active : ""}`}
              aria-current={m === daf.masechet ? "true" : undefined}
            >
              {m}
            </Link>
          ))}
        </div>
        <h3 className={styles.dafimTitle}>מסכת {daf.masechet}</h3>
        <div className={styles.dafim}>
          {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
            <Link
              key={n}
              href={dafHref(daf.masechet, n)}
              className={`${styles.daf} ${n === daf.daf ? styles.current : ""} ${
                today && today.masechet === daf.masechet && today.daf === n ? styles.todayDaf : ""
              }`}
              aria-current={n === daf.daf ? "page" : undefined}
            >
              {dafLabel(n)}
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}
