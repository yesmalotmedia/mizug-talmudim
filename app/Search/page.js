// החיפוש החכם (בטא): page-components/search/SearchPage.js, app/api/search
import SearchPage from "@/page-components/search/SearchPage";

export const metadata = {
  title: "חיפוש",
  description: "חיפוש חכם במאמרי התלמוד הממוזג ובשיעורי בית המדרש: כתבו נושא, שאלה או מקום.",
  alternates: { canonical: "/Search" },
  robots: { index: false }, // בשלב ניסיון, כמו בחיפוש של אתר הזוהר
};

export default function Page() {
  return <SearchPage />;
}
