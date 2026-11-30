"use client";
// דף מאמר בתלמוד הממוזג. הטקסט (body) מגיע מהשרת כבר בתצוגת השוואה (lib/memuzagHtml.js).
import React, { useContext } from "react";
import Link from "next/link";
import { AppContext } from "@/app/providers";
import Form from "../contact/Form";
import LoaderAnimation from "../../components/elements/LoaderAnimation";
import ReadingTools from "@/components/reading/ReadingTools";
import RememberVisit from "@/components/learning/RememberVisit";
import SefariaLinker from "@/components/reading/SefariaLinker";
import styles from "./MemuzagArticle.module.css";

// "ברכות דף ב עמוד א"
export function articleName(a) {
  return [a?.masecet, a?.daf && `דף ${a.daf}`, a?.page && `עמוד ${a.page}`].filter(Boolean).join(" ");
}

function MemuzagNav({ list, currentId }) {
  const index = list.findIndex((item) => String(item.id) === String(currentId));
  if (index === -1) return null;
  const prev = list[index - 1];
  const next = list[index + 1];
  if (!prev && !next) return null;

  // לפעמים כמה מאמרים על אותו עמוד: "ברכות דף ב עמוד א (המשך)"
  const current = articleName(list[index]);
  const label = (item, word) => (articleName(item) === current ? `${current} (${word})` : articleName(item));

  return (
    <nav className={styles.nav} aria-label="מעבר בין עמודים">
      {prev && (
        <Link href={`/TalmudHaMemuzag/${prev.id}`} className={styles.navPrev}>
          <span className={styles.navHint}>→ הקודם</span>
          <span className={styles.navTitle}>{label(prev, "חלק קודם")}</span>
        </Link>
      )}
      {next && (
        <Link href={`/TalmudHaMemuzag/${next.id}`} className={styles.navNext}>
          <span className={styles.navHint}>הבא ←</span>
          <span className={styles.navTitle}>{label(next, "המשך")}</span>
        </Link>
      )}
    </nav>
  );
}

function TalmudMemuzagSection({ id, initialArticle }) {
  const { parsedMemuzagData, colors } = useContext(AppContext);

  // המאמר מגיע מהשרת עם הטקסט המלא. הרשימה שבזיכרון (בלי body) משמשת לכפתורי הבא/הקודם.
  const article =
    initialArticle || parsedMemuzagData.find((item) => String(item?.id) === String(id));

  if (!article) {
    return (
      <div className={styles.loader}>
        <LoaderAnimation isLoading color={colors.orange} />
      </div>
    );
  }

  const { talmud, masecet, perek, daf } = article;
  const isYerushalmi = talmud === "ירושלמי";

  return (
    <article className={styles.page}>
      <header>
        <nav className={styles.breadcrumb} aria-label="מיקום באתר">
          <Link href="/TalmudHaMemuzag">התלמוד הממוזג</Link>
          {talmud && (
            <>
              <span className={styles.sep}>›</span>
              <span>{talmud}</span>
            </>
          )}
          {masecet && (
            <>
              <span className={styles.sep}>›</span>
              <span>{masecet}</span>
            </>
          )}
        </nav>

        <h1 className={styles.title}>{articleName(article)}</h1>

        <div className={styles.meta}>
          {talmud && (
            <span className={isYerushalmi ? styles.chipYerushalmi : styles.chipBavli}>
              תלמוד {talmud}
            </span>
          )}
          {perek && <span className={styles.chip}>פרק {perek}</span>}
          {daf && masecet && <span className={styles.chip}>מסכת {masecet}</span>}
        </div>

        <ReadingTools
          title={`${articleName(article)} - התלמוד הממוזג`}
          item={{
            type: "memuzag",
            id: article.id,
            title: articleName(article),
            subtitle: [talmud && `תלמוד ${talmud}`, perek && `פרק ${perek}`].filter(Boolean).join(" · "),
            href: `/TalmudHaMemuzag/${article.id}`,
          }}
        />
      </header>

      <RememberVisit
        type="memuzag"
        id={article.id}
        title={articleName(article)}
        subtitle={[talmud && `תלמוד ${talmud}`, perek && `פרק ${perek}`].filter(Boolean).join(" · ")}
        href={`/TalmudHaMemuzag/${article.id}`}
      />

      <div className={styles.divider} />

      <div className={styles.body} dangerouslySetInnerHTML={{ __html: article.body || "" }} />

      <SefariaLinker lessonId={article.id} />

      <MemuzagNav list={parsedMemuzagData} currentId={article.id} />

      <Form
        title={"מעוניינים להגיב על השיעור? שלחו לנו הודעה"}
        lesson_name={`תלמוד ממוזג ${talmud || ""} ${masecet || ""} ${perek || ""} ${daf || ""}`}
      />
    </article>
  );
}

export default TalmudMemuzagSection;
