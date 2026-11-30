"use client";
import React, { useContext, useState } from "react";
import { AppContext } from "@/app/providers";
import HeroHomePage from "../../components/heroHomepage/HeroHomePage";
import Spacer from "../../components/elements/Spacer";
import HeroBeitHamidrash from "../../components/elements/HeroSection";
import SeltectButtons from "./SeltectButtons";
import SideBarSearch from "./sideBarSearch/SideBarSearch";
import LessonsSection from "./lessons/LessonSection";
import HeroSection from "../../components/elements/HeroSection";
import LessonsCollection from "./lessons/LessonsCollection";
import { useParams } from "@/lib/router";
import LoaderAnimation from "../../components/elements/LoaderAnimation";
import ContinueCard from "@/components/learning/ContinueCard";

const BeitHamidrash = ({ lesson }) => {
  const { topic } = useParams();
  console.log(topic);
  // data
  const {
    responsive,
    colors,
    bgColors,
    isMobile,
    videos,
    categories,
    loadingCategories,
    lessonsType,
    setlessonsType,
    setlessonsFilter,
    lessonsFilter,
    loadingPosts,
    selectedTopic,
    setSelectedTopic,
    selectedRabbi,
    setSelectedRabbi,
  } = useContext(AppContext);

  // states
  const { videoId } = useParams();
  // styles
  const styles = {
    mainSection: {
      padding: 15,
      display: "flex",
      margin: isMobile ? 0 : 100,
      justifyContent: "center",
    },
    titleSection: {
      display: "flex",
      width: "60%",
      justifyContent: "space-between",
      // margin: "auto",
    },
    selectionButtonContainer: isMobile
      ? {
          overflowY: "auto",
          margin: "-50px 0 20px 0",
          paddingTop: 100,
          scrollbarWidth: "none",
          paddingRight: 70,
        }
      : {},
  };
  // functions

  return (
    <>
      <HeroSection
        title={"בית המדרש"}
        backgroundImage={"/hero2.webp"}
        subTitle={"בחרו את הנושא שמעניין אתכם"}
        titleColor={colors.white}
        height={videoId ? responsive("300px", "260px", "200px") : responsive("60vmin", "50vmin", "75vmin")}
        marginTop={videoId ? responsive(70, 60, 60) : 95}
      />

      {/* בדף שיעור: בלי כפתורי הנושאים ובלי החיפוש בצד, כדי שהשיעור יתחיל במסך הראשון */}
      {videoId ? (
        <LessonsSection videoId={videoId} lesson={lesson} />
      ) : (
        <>
          <div style={styles.selectionButtonContainer}>
            <SeltectButtons
              lessonsType={lessonsType}
              setlessonsType={setlessonsType}
              selectedTopic={selectedTopic}
              setSelectedTopic={setSelectedTopic}
            />
          </div>
          <div style={{ marginTop: 30 }}>
            <ContinueCard type="lesson" />
          </div>
        </>
      )}

      {!videoId && (
      <section style={styles.mainSection}>
        {!isMobile && (
          <SideBarSearch
            lessonsType={lessonsType}
            setlessonsType={setlessonsType}
            selectedTopic={selectedTopic}
            setSelectedTopic={setSelectedTopic}
            selectedRabbi={selectedRabbi}
            setSelectedRabbi={setSelectedRabbi}
          />
        )}
        {loadingPosts ? (
          <LoaderAnimation isLoading={loadingPosts} color={colors.orange} />
        ) : (
          <LessonsCollection lessonsType={lessonsType} setlessonsType={setlessonsType} />
        )}
      </section>
      )}
    </>
  );
};

export default BeitHamidrash;
