"use client";
import React from "react";
import LastLessons from "../../components/lastLessons/LastLessons";
import ContinueCard from "@/components/learning/ContinueCard";
import AboutSection from "../../components/aboutSection/AboutSection";
import DailyText from "../../components/dailyText/DailyText";
import Spacer from "../../components/elements/Spacer";
import HeroHomePage from "../../components/heroHomepage/HeroHomePage";
import GallerySection from "../../components/gallerySection/GallerySection";
import DedicationSection from "../../components/dedicationSection/DedicationSection";

const Home = ({ today }) => {
  return (
    <div>
      <Spacer height={60} />
      <HeroHomePage />
      <LastLessons />
      {/* "היום בבית המדרש" נבנה בשרת (app/page.js) ומגיע לכאן מוכן */}
      <div style={{ margin: "34px 0 0" }}>{today}</div>
      <div style={{ position: "relative", zIndex: 2, margin: "28px 0 8px" }}>
        <ContinueCard />
      </div>
      <AboutSection />
      <GallerySection />
      <Spacer height={"12vw"} />
      <DailyText />
      <DedicationSection />
    </div>
  );
};

export default Home;
