// "היום בבית המדרש" (כמו באתר ישיבת מעלות): התאריך העברי, הפרשה, חג קרוב, והדף היומי בירושלמי ובבבלי.
// קומפוננטת שרת: הכול מגיע ב-HTML, בלי טעינה בדפדפן.
import Link from "next/link";
import { jewishToday } from "@/lib/jewishCalendar";
import { getMemuzagList } from "@/lib/wp";
import styles from "./TodayInBeitMidrash.module.css";

const when = (days) => (days === 0 ? "היום" : days === 1 ? "מחר" : `בעוד ${days} ימים`);

export default async function TodayInBeitMidrash() {
  const today = jewishToday();
  // מאמר בתלמוד הממוזג על הדף היומי בבבלי, אם יש
  const list = await getMemuzagList().catch(() => []);
  const memuzag = list.find(
    (a) => a.talmud === "בבלי" && a.masecet === today.bavli.masechet && a.daf === today.bavli.daf
  );

  return (
    <section className={styles.wrap} aria-labelledby="today-title">
      <div className={styles.card}>
        <div className={styles.head}>
          <h2 id="today-title" className={styles.title}>
            היום בבית המדרש
          </h2>
          <span className={styles.date}>{today.hebrewDate}</span>
        </div>

        <div className={styles.items}>
          {today.yerushalmi && (
            <a className={`${styles.item} ${styles.yerushalmi}`} href={today.yerushalmi.url} target="_blank" rel="noopener noreferrer">
              <span className={styles.kicker}>הדף היומי בירושלמי</span>
              <span className={styles.value}>{today.yerushalmi.label}</span>
              <span className={styles.action}>ללמוד בספריא ↗</span>
            </a>
          )}

          {memuzag ? (
            <Link className={`${styles.item} ${styles.bavli}`} href={`/TalmudHaMemuzag/${memuzag.id}`}>
              <span className={styles.kicker}>הדף היומי בבבלי</span>
              <span className={styles.value}>{today.bavli.label}</span>
              <span className={styles.action}>ההשוואה בתלמוד הממוזג ←</span>
            </Link>
          ) : (
            <div className={`${styles.item} ${styles.bavli}`}>
              <span className={styles.kicker}>הדף היומי בבבלי</span>
              <span className={styles.value}>{today.bavli.label}</span>
              <Link className={styles.action} href="/TalmudHaMemuzag">
                למפת התלמוד הממוזג ←
              </Link>
            </div>
          )}

          {(today.parasha || today.holiday) && (
            <div className={`${styles.item} ${styles.week}`}>
              {today.parasha && (
                <>
                  <span className={styles.kicker}>פרשת השבוע</span>
                  <span className={styles.value}>{today.parasha}</span>
                </>
              )}
              {today.holiday && (
                <span className={styles.holiday}>
                  {today.holiday.name} {when(today.holiday.daysAway)}
                </span>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
