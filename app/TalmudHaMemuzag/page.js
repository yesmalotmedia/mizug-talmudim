import TalmudHaMemuzag from "@/page-components/talmudHaMemuzag/TalmudHaMemuzag";

export const metadata = {
  title: "התלמוד הממוזג",
  description: "התלמוד הבבלי והתלמוד הירושלמי זה לצד זה: סוגיות הבבלי עם המקבילות שלהן בירושלמי, לפי מסכת, פרק ודף.",
  alternates: { canonical: "/TalmudHaMemuzag" },
};

export default function Page() {
  return <TalmudHaMemuzag />;
}
