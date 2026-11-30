// עמוד הרשימה של התלמוד הממוזג: מפת ש"ס שנבנית בשרת (page-components/talmudHaMemuzag/MemuzagMap.js)
import MemuzagListHero from "@/page-components/talmudHaMemuzag/MemuzagListHero";
import MemuzagMap from "@/page-components/talmudHaMemuzag/MemuzagMap";
import ContinueCard from "@/components/learning/ContinueCard";
import { getMemuzagList } from "@/lib/wp";

export const revalidate = 600;

export const metadata = {
  title: "התלמוד הממוזג",
  description:
    "התלמוד הבבלי והתלמוד הירושלמי זה לצד זה: מפת כל המאמרים לפי מסכת, פרק, דף ועמוד, עם המקבילות בירושלמי ובמדרש.",
  alternates: { canonical: "/TalmudHaMemuzag" },
};

export default async function Page() {
  const list = await getMemuzagList();
  return (
    <div>
      <MemuzagListHero />
      <div style={{ marginTop: 30 }}>
        <ContinueCard type="memuzag" />
      </div>
      <MemuzagMap list={list} />
    </div>
  );
}
