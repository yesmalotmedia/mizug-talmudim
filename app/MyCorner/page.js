import MyCorner from "@/components/learning/MyCorner";
import { getMemuzagList } from "@/lib/wp";

export const metadata = {
  title: "הפינה שלי",
  description: "המשך לימוד, מאמרים ושיעורים שמורים, וסיכום הלימוד שלכם באתר.",
  robots: { index: false },
};

export default async function Page() {
  const total = (await getMemuzagList().catch(() => [])).length;
  return <MyCorner memuzagTotal={total} />;
}
