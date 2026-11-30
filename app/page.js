import Home from "@/page-components/home/Home";
import TodayInBeitMidrash from "@/components/today/TodayInBeitMidrash";
import SeedData from "@/components/SeedData";
import { getLatestLessons } from "@/lib/wp";

export default async function Page() {
  // השיעורים האחרונים נטענים בשרת ומגיעים מוכנים (בלי סימן טעינה)
  const lastVideos = await getLatestLessons().catch(() => []);
  return (
    <SeedData lastVideos={lastVideos}>
      <Home today={<TodayInBeitMidrash />} />
    </SeedData>
  );
}
