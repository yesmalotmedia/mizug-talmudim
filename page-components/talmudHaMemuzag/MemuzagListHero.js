"use client";
// רצועת הכותרת של עמוד הרשימה (HeroSection צריך את ה-Context של האתר, ולכן קומפוננטת לקוח)
import { useContext } from "react";
import { AppContext } from "@/app/providers";
import HeroSection from "../../components/elements/HeroSection";

export default function MemuzagListHero() {
  const { colors, responsive } = useContext(AppContext);
  return (
    <HeroSection
      backgroundImage={"/heroTalmudMemuzag.webp"}
      title={" התלמוד הממוזג "}
      subTitle={"עד שילך עמנו אור הבבלי ויתאחד עם התלמוד הירושלמי"}
      titleColor={colors.white}
      height={responsive("46vmin", "44vmin", "62vmin")}
      marginTop={responsive("60px", "70px", "70px")}
    />
  );
}
