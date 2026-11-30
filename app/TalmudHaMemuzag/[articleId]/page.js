// מאמר בתלמוד הממוזג: נטען בשרת, כך שגוגל רואה את הטקסט, והכותרת והתיאור לכל דף.
import { notFound } from "next/navigation";
import TalmudHaMemuzag from "@/page-components/talmudHaMemuzag/TalmudHaMemuzag";
import { getMemuzagArticle } from "@/lib/wp";
import { plainText } from "@/lib/html";
import { OG_IMAGES } from "@/lib/site";

export const revalidate = 3600;

// "שבת דף לה עמוד א (בבלי)"
function articleTitle(a) {
  return [a.masecet, a.daf && `דף ${a.daf}`, a.page && `עמוד ${a.page}`].filter(Boolean).join(" ") +
    (a.talmud ? ` (${a.talmud})` : "");
}

export async function generateMetadata({ params }) {
  const { articleId } = await params;
  const article = await getMemuzagArticle(articleId);
  if (!article) return { title: "המאמר לא נמצא", robots: { index: false } };
  const title = `${articleTitle(article)} - התלמוד הממוזג`;
  // "עירובין דף נב עמוד ב (בבלי): הבבלי והירושלמי זה לצד זה. רבי אליעזר אומר..."
  // בלי המספר שלפני ההשוואה ובלי תוויות העמודות ("בבלי", "ירושלמי פ"ד ה"ה") — ראו lib/memuzagHtml.js
  const text = String(article.body || "")
    .replace(/<h\d[^>]*>[\s\S]*?<\/h\d>/g, " ")
    .replace(/<div class="mz-num">[\s\S]*?<\/div>/g, " ")
    .replace(/<span class="mz-label">[\s\S]*?<\/span>/g, " ")
    .replace(/<div class="mz-sublabel">[\s\S]*?<\/div>/g, " ");
  const description = plainText(`${articleTitle(article)}: הבבלי והירושלמי זה לצד זה. ${plainText(text, 400)}`, 160);
  return {
    title,
    description,
    alternates: { canonical: `/TalmudHaMemuzag/${article.id}` },
    openGraph: { title, description, type: "article", url: `/TalmudHaMemuzag/${article.id}`, images: OG_IMAGES },
  };
}

export default async function Page({ params }) {
  const { articleId } = await params;
  const article = await getMemuzagArticle(articleId);
  if (!article) notFound();
  return <TalmudHaMemuzag article={article} />;
}
