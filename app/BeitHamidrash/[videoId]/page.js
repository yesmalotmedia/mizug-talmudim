// דף שיעור: נטען בשרת, עם כותרת, תיאור ותמונה מיוטיוב לכל שיעור.
import { notFound } from "next/navigation";
import BeitHamidrash from "@/page-components/beitHamidrash/BeitHamidrash";
import { getLesson } from "@/lib/wp";
import { plainText } from "@/lib/html";
import { OG_IMAGES } from "@/lib/site";
import extractYoutubeCoverByVideoId from "@/assets/extractYoutubeCoverByVideoId";

export const revalidate = 3600;

export async function generateMetadata({ params }) {
  const { videoId } = await params;
  const lesson = await getLesson(videoId);
  if (!lesson) return { title: "השיעור לא נמצא", robots: { index: false } };
  const title = lesson.rabbiName && !lesson.rabbiName.includes("חסר")
    ? `${lesson.title} - ${lesson.rabbiName}`
    : lesson.title;
  const description =
    plainText(lesson.article, 160) || `שיעור בבית המדרש לאיחוד התלמודים: ${lesson.title}`;
  // תמונת השיעור מיוטיוב, רק כשיש סרטון (אחרת תמונת האתר מה-layout)
  const image = String(lesson.url || "").includes("/embed/") ? extractYoutubeCoverByVideoId(lesson.url) : null;
  return {
    title,
    description,
    alternates: { canonical: `/BeitHamidrash/${lesson.id}` },
    openGraph: {
      title,
      description,
      type: "article",
      url: `/BeitHamidrash/${lesson.id}`,
      images: image ? [{ url: image }] : OG_IMAGES,
    },
  };
}

export default async function Page({ params }) {
  const { videoId } = await params;
  const lesson = await getLesson(videoId);
  if (!lesson) notFound();
  return <BeitHamidrash lesson={lesson} />;
}
