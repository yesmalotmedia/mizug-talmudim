"use client";
import React, { useContext, useState, useEffect } from "react";
import { AppContext } from "@/app/providers";
import HeroSection from "../../components/elements/HeroSection";
import TalmudMemuzagCollection from "./TalmudMemuzagCollection";
import { useParams } from "@/lib/router";
import TalmudMemuzagSection from "./TalmudMemuzagSection";
import MemuzagSideBarSearch from "./MemuzagSideBarSearch";
import getTalmudMemuzagCategories from "../../assets/getTalmudMemuzagCategories";
import MemuzagMobileFilter from "./MemuzagMobileFilter";
import ContinueCard from "@/components/learning/ContinueCard";

export default function TalmudHaMemuzag({ article }) {
  const { parsedMemuzagData, colors, responsive, isMobile } =
    useContext(AppContext);
  const { articleId } = useParams();

  // Manage the filter as a state in the parent component
  const [filter, setFilter] = useState({
    selectedTalmud: "בבלי", // Start with "בבלי" as the default
    selectedMasechet: "הכל",
    selectedPerek: "הכל",
    selectedDaf: "הכל",
  });

  const [options, setOptions] = useState(
    getTalmudMemuzagCategories(parsedMemuzagData, filter)
  );

  // Update options when the filter changes
  useEffect(() => {
    setOptions(getTalmudMemuzagCategories(parsedMemuzagData, filter));
  }, [filter, parsedMemuzagData]); // Update options whenever filter or data changes

  const handleFilterChange = (updatedFilter) => {
    setFilter((prevFilter) => ({
      ...prevFilter,
      ...updatedFilter,
    }));
  };

  // הדפסה של הערכים המעודכנים של הפילטר
  useEffect(() => {
    console.log(filter);
  }, [filter]);

  // styles
  const styles = {
    mainSection: {
      padding: 15,
      display: "flex",
      margin: isMobile ? 0 : 100,
      justifyContent: "center",
      flexDirection: isMobile ? "column" : "row", // added flex direction for mobile
    },
    titleSection: {
      display: "flex",
      width: "60%",
      justifyContent: "space-between",
    },
  };

  return (
    <div>
      {/* בדף מאמר: רצועה נמוכה, כדי שהטקסט יתחיל כבר במסך הראשון */}
      <HeroSection
        backgroundImage={"/heroTalmudMemuzag.webp"}
        title={" התלמוד הממוזג "}
        subTitle={"עד שילך עמנו אור הבבלי ויתאחד עם התלמוד הירושלמי"}
        titleColor={colors.white}
        height={
          articleId
            ? responsive("300px", "260px", "200px")
            : responsive("78vmin", "60vmin", "85vmin")
        }
        marginTop={articleId ? responsive("70px", "60px", "60px") : responsive("40px", "90px", "90px")}
      />
      {!articleId && (
        <div style={{ marginTop: 30 }}>
          <ContinueCard type="memuzag" />
        </div>
      )}
      <section style={articleId ? undefined : styles.mainSection}>
        {!isMobile
          ? !articleId && (
              <MemuzagSideBarSearch
                options={options}
                filter={filter}
                onFilterChange={handleFilterChange}
              />
            )
          : !articleId && (
              <MemuzagMobileFilter
                options={options}
                filter={filter}
                onFilterChange={handleFilterChange}
              />
            )}
        {articleId ? (
          <TalmudMemuzagSection id={articleId} initialArticle={article} />
        ) : (
          <TalmudMemuzagCollection filter={filter} />
        )}
      </section>
    </div>
  );
}
