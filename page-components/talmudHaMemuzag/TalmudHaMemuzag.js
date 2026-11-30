"use client";
// דף מאמר בתלמוד הממוזג: רצועת כותרת נמוכה ומתחתיה המאמר.
// עמוד הרשימה (מפת הש"ס) נמצא ב-MemuzagMap.js ונבנה בשרת (app/TalmudHaMemuzag/page.js).
import React, { useContext } from "react";
import { AppContext } from "@/app/providers";
import HeroSection from "../../components/elements/HeroSection";
import TalmudMemuzagSection from "./TalmudMemuzagSection";
import { useParams } from "@/lib/router";

export default function TalmudHaMemuzag({ article }) {
  const { colors, responsive } = useContext(AppContext);
  const { articleId } = useParams();

  return (
    <div>
      <HeroSection
        backgroundImage={"/heroTalmudMemuzag.webp"}
        title={" התלמוד הממוזג "}
        subTitle={"עד שילך עמנו אור הבבלי ויתאחד עם התלמוד הירושלמי"}
        titleColor={colors.white}
        height={responsive("300px", "260px", "200px")}
        marginTop={responsive("70px", "60px", "60px")}
      />
      <section>
        <TalmudMemuzagSection id={articleId || article?.id} initialArticle={article} />
      </section>
    </div>
  );
}
