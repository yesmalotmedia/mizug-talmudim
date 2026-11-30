import BeitHamidrash from "@/page-components/beitHamidrash/BeitHamidrash";
import SeedData from "@/components/SeedData";
import { getLessonsForList } from "@/lib/wp";

export const revalidate = 600;

export const metadata = {
  title: "בית המדרש",
  description: "שיעורי עיון, דף יומי וכללים מבית המדרש לאיחוד התלמודים.",
  alternates: { canonical: "/BeitHamidrash" },
};

export default async function Page() {
  // הרשימה נטענת בשרת ומגיעה מוכנה; אם וורדפרס לא עונה, הדפדפן טוען אותה כמו קודם
  const videos = await getLessonsForList().catch(() => []);
  return (
    <SeedData videos={videos}>
      <BeitHamidrash />
    </SeedData>
  );
}
