// מפת הש"ס של התלמוד הממוזג: תלמוד ← מסכת ← פרק ← רשת דפים, ובכל דף עמוד א ועמוד ב.
// עמוד שיש עליו מאמר הוא קישור; עמוד בלי מאמר מוצג אפור. נבנה בשרת (בלי JavaScript בדפדפן),
// כך שהמפה מופיעה מיד וגוגל רואה את כל הקישורים. הרשימה כבר ממוינת (compareMemuzag).
import Link from "next/link";
import { dafNumber } from "@/assets/ExtractTalmudMemuzagData";
import MemuzagPicker from "./MemuzagPicker";
import styles from "./MemuzagMap.module.css";

const groupBy = (items, key) => {
  const map = new Map();
  for (const item of items) {
    const k = key(item);
    if (!map.has(k)) map.set(k, []);
    map.get(k).push(item);
  }
  return map;
};

const count = (n) => (n === 1 ? "מאמר אחד" : `${n} מאמרים`);
const anchor = (talmud, masechet) => `m-${talmud}-${masechet}`.replace(/\s+/g, "-");

function Amud({ articles, page }) {
  const list = articles.filter((a) => (a.page || "א") === page);
  if (!list.length) {
    return (
      <span className={styles.amudEmpty} aria-hidden="true">
        {page}
      </span>
    );
  }
  return (
    <Link
      href={`/TalmudHaMemuzag/${list[0].id}`}
      className={styles.amud}
      title={list.length > 1 ? `${list.length} מאמרים על העמוד` : undefined}
      aria-label={`דף ${articles[0].daf} עמוד ${page}${list.length > 1 ? ` (${list.length} מאמרים)` : ""}`}
    >
      {page}
      {list.length > 1 && <sup className={styles.multi}>{list.length}</sup>}
    </Link>
  );
}

export default function MemuzagMap({ list }) {
  const byTalmud = groupBy(list, (a) => a.talmud || "בבלי");
  const masechtot = [...byTalmud].flatMap(([talmud, items]) =>
    [...groupBy(items, (a) => a.masecet || "אחר")].map(([masechet, articles]) => ({ talmud, masechet, articles }))
  );

  return (
    <div className={styles.wrap}>
      <header className={styles.intro}>
        <h1 className={styles.h1}>מפת התלמוד הממוזג</h1>
        <p className={styles.lead}>
          הבבלי והירושלמי זה לצד זה: {count(list.length)} ב-{masechtot.length} מסכתות. בחרו מסכת, ובתוכה את הדף
          והעמוד.
        </p>
        <nav className={styles.tabs} aria-label="מסכתות">
          {masechtot.map(({ talmud, masechet, articles }) => (
            <a key={talmud + masechet} href={`#${anchor(talmud, masechet)}`} className={styles.tab}>
              {masechet}
              {talmud !== "בבלי" && <span className={styles.tabTalmud}> ({talmud})</span>}
              <span className={styles.tabCount}>{articles.length}</span>
            </a>
          ))}
        </nav>
        <p className={styles.legend}>
          <span className={styles.amudSample}>א</span> עמוד שיש עליו מאמר
          <span className={styles.amudEmptySample}>ב</span> עדיין אין
        </p>
      </header>

      <MemuzagPicker
        items={list.map(({ id, talmud, masecet, daf, page }) => ({ id, talmud, masecet, daf, page }))}
      />

      {masechtot.map(({ talmud, masechet, articles }) => {
        const perakim = [...groupBy(articles, (a) => a.perek || "")].sort(
          ([a], [b]) => dafNumber(a) - dafNumber(b)
        );
        return (
          <section key={talmud + masechet} id={anchor(talmud, masechet)} className={styles.masechet}>
            <div className={styles.masechetHead}>
              <h2 className={styles.h2}>
                {masechet === "אחר" ? "מאמרים נוספים" : `מסכת ${masechet}`}
                {talmud !== "בבלי" && <span className={styles.talmudTag}>תלמוד {talmud}</span>}
              </h2>
              <span className={styles.masechetCount}>{count(articles.length)}</span>
            </div>

            {perakim.map(([perek, items]) => {
              const dapim = [...groupBy(items, (a) => a.daf || "")];
              const first = dapim[0]?.[0];
              const last = dapim[dapim.length - 1]?.[0];
              return (
                <div key={perek} className={styles.perek}>
                  <div className={styles.perekHead}>
                    <span className={styles.perekName}>{perek ? `פרק ${perek}` : "בלי פרק"}</span>
                    {first && (
                      <span className={styles.perekRange}>
                        {first === last ? `דף ${first}` : `דפים ${first}–${last}`}
                      </span>
                    )}
                  </div>
                  <div className={styles.grid}>
                    {dapim.map(([daf, dafArticles]) => (
                      <div key={daf} className={styles.daf}>
                        <span className={styles.dafName}>{daf || "—"}</span>
                        <span className={styles.amudim}>
                          <Amud articles={dafArticles} page="א" />
                          <Amud articles={dafArticles} page="ב" />
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </section>
        );
      })}
    </div>
  );
}
