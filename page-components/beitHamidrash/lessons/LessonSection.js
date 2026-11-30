"use client";
// דף שיעור. השיעור מגיע מהשרת (app/BeitHamidrash/[videoId]) עם הטקסט כבר מנוקה (lib/lessonHtml.js).
// אותו עיצוב קריאה כמו במאמרי התלמוד הממוזג.
import React, { useContext } from "react";
import Link from "next/link";
import { AppContext } from "@/app/providers";
import YouTubeVideo2 from "../../../components/elements/youTubeVideo2";
import LoaderAnimation from "../../../components/elements/LoaderAnimation";
import ReadingTools from "@/components/reading/ReadingTools";
import RememberVisit from "@/components/learning/RememberVisit";
import SefariaLinker from "@/components/reading/SefariaLinker";
import ListenButton from "@/components/player/ListenButton";
import Form from "../../contact/Form";
import styles from "./LessonPage.module.css";

const videoIdOf = (url = "") => url.match(/(?:embed\/|v=|youtu\.be\/)([a-zA-Z0-9_-]{11})/)?.[1];

export default function LessonSection({ videoId, lesson }) {
  const { colors, videos, useCategoryNameById } = useContext(AppContext);

  // השיעור מגיע מהשרת (כולל הטקסט המלא); בלעדיו, מהרשימה שבזיכרון
  const video = lesson || videos?.find((item) => String(item?.id) === String(videoId));
  const mainCategory = useCategoryNameById(video?.categories?.[0]);
  const subCategory = useCategoryNameById(video?.categories?.[1]);

  if (!video) {
    return (
      <div className={styles.loader}>
        <LoaderAnimation isLoading color={colors.orange} />
      </div>
    );
  }

  const types = video.contentType || [];
  const isVideo = types.includes("video") || types.includes("וידאו");
  const isAudio = types.includes("audio");
  const isText = types.includes("text");
  const hasRabbi = video.rabbiName && !video.rabbiName.includes("חסר");
  const ytId = videoIdOf(video.url);
  const categories = [mainCategory, subCategory].filter((c) => c && c !== "קטגוריה");
  // השיעור בצורה שהנגן הקבוע צריך (components/player/PlayerProvider)
  const playerLesson = {
    id: video.id,
    title: video.title,
    rabbiName: hasRabbi ? video.rabbiName : "",
    url: video.url,
    thumbnail: ytId ? `https://i.ytimg.com/vi/${ytId}/mqdefault.jpg` : null,
  };

  return (
    <article className={styles.page}>
      <header>
        <nav className={styles.breadcrumb} aria-label="מיקום באתר">
          <Link href="/BeitHamidrash">בית המדרש</Link>
          {categories.map((c) => (
            <React.Fragment key={c}>
              <span className={styles.sep}>›</span>
              <span>{c}</span>
            </React.Fragment>
          ))}
        </nav>

        <h1 className={styles.title}>{video.title}</h1>

        <div className={styles.meta}>
          {hasRabbi && <span className={styles.rabbi}>{video.rabbiName}</span>}
          {video.heDate && <span className={styles.chip}>{video.heDate}</span>}
          {video.readingMinutes > 0 && isText && (
            <span className={styles.chip}>זמן קריאה: {video.readingMinutes} דק׳</span>
          )}
        </div>

        <ReadingTools
          title={video.title}
          item={{
            type: "lesson",
            id: video.id,
            title: video.title,
            subtitle: [hasRabbi && video.rabbiName, video.heDate].filter(Boolean).join(" · "),
            href: `/BeitHamidrash/${video.id}`,
          }}
        />
      </header>

      <RememberVisit
        type="lesson"
        id={video.id}
        title={video.title}
        subtitle={[hasRabbi && video.rabbiName, video.heDate].filter(Boolean).join(" · ")}
        href={`/BeitHamidrash/${video.id}`}
      />

      {video.dedicatedTo && <p className={styles.dedication}>{video.dedicatedTo}</p>}

      {isVideo && (
        <div className={styles.media}>
          <YouTubeVideo2 url={video.url} title={video.title} />
        </div>
      )}

      {/* האזנה בנגן הקבוע שבתחתית המסך: ממשיך לנגן במעבר בין דפים ובמסך נעול */}
      {(isAudio || isVideo) && ytId && (
        <div className={isVideo ? styles.listenRow : styles.audio}>
          {!isVideo && (
            // eslint-disable-next-line @next/next/no-img-element
            <img className={styles.audioThumb} src={`https://i.ytimg.com/vi/${ytId}/mqdefault.jpg`} alt="" loading="lazy" />
          )}
          <div className={styles.audioMain}>
            <ListenButton lesson={playerLesson} label={isVideo ? "האזנה בלבד (בלי וידאו)" : "האזנה לשיעור"} />
            <p className={styles.listenHint}>ממשיך לנגן גם כשעוברים לדף אחר</p>
          </div>
        </div>
      )}

      {isText && video.article && (
        <div className={styles.body} dangerouslySetInnerHTML={{ __html: video.article }} />
      )}
      {isText && video.article && <SefariaLinker lessonId={video.id} />}

      <div className={styles.form}>
        <Form title={"מעוניינים להגיב על השיעור? שלחו לנו הודעה"} lesson_name={video.title} />
      </div>
    </article>
  );
}
