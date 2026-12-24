// מפת אתר מלאה: דפים קבועים, כל מאמרי התלמוד הממוזג, כל השיעורים וכל הכתבות.
import { SITE_URL } from "@/lib/site";
import { getMemuzagList, getLessonList, getNewsList } from "@/lib/wp";

export const revalidate = 3600;

const STATIC_ROUTES = ["", "/TalmudHaMemuzag", "/BeitHamidrash", "/DafYomi", "/WhatsNew", "/About", "/Publishing", "/Terumot", "/Contact", "/accessibility"];

export default async function sitemap() {
  const [memuzag, lessons, news] = await Promise.all([
    getMemuzagList().catch(() => []),
    getLessonList().catch(() => []),
    getNewsList().catch(() => []),
  ]);
  const lastModified = (gmt) => (gmt ? new Date(`${gmt}Z`) : undefined);

  return [
    ...STATIC_ROUTES.map((route) => ({
      url: `${SITE_URL}${route}`,
      changeFrequency: "weekly",
      priority: route === "" ? 1 : 0.8,
    })),
    ...memuzag.map((a) => ({
      url: `${SITE_URL}/TalmudHaMemuzag/${a.id}`,
      lastModified: lastModified(a.modified),
      changeFrequency: "monthly",
      priority: 0.7,
    })),
    ...lessons.map((l) => ({
      url: `${SITE_URL}/BeitHamidrash/${l.id}`,
      lastModified: lastModified(l.modified_gmt),
      changeFrequency: "monthly",
      priority: 0.6,
    })),
    ...news.map((n) => ({
      url: `${SITE_URL}/WhatsNew/${n.id}`,
      lastModified: lastModified(n.modified_gmt),
      changeFrequency: "yearly",
      priority: 0.4,
    })),
  ];
}
