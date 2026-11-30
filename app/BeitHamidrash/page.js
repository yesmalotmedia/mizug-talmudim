import BeitHamidrash from "@/page-components/beitHamidrash/BeitHamidrash";

export const metadata = {
  title: "בית המדרש",
  description: "שיעורי עיון, דף יומי וכללים מבית המדרש לאיחוד התלמודים.",
  alternates: { canonical: "/BeitHamidrash" },
};

export default function Page() {
  return <BeitHamidrash />;
}
