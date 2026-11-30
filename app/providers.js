"use client";
// הנתונים המשותפים לכל האתר (מה שהיה ב-App.js באתר הריאקט).
// ההבדל העיקרי: נמשכים רק השדות שהרשימות צריכות. הטקסט המלא של שיעור או מאמר
// נטען בשרת, רק בדף שלו (app/BeitHamidrash/[videoId], app/TalmudHaMemuzag/[articleId]).
// כך כניסה לאתר מורידה כ-250KB במקום כ-14MB.
import React, { useEffect, useState } from "react";
import { BROWSER_API as WP_API } from "@/lib/site";
import { useCategoryIdByName, useCategoryNameById } from "@/assets/useCategories";
import colors from "@/styles/colors";
import bgColors from "@/styles/bg-colors";
import animations from "@/styles/animations";
import pagesList from "@/page-components/pagesList";
import description from "@/data/description";
import dailyTextsData from "@/data/dailyTextsData";
import useFetch from "@/assets/useFetch";
import ExtractPostsData from "@/assets/extractPostsData";
import getCategoriesByParent from "@/assets/getCategoriesByParent";
import ExtractNewsData from "@/assets/ExtractNewsData";
import useResponsive from "@/Hooks/useResponsive";
import ExtractPublishData from "@/assets/ExtractPublishData";
import ExtractTalmudMemuzagData from "@/assets/ExtractTalmudMemuzagData";

export const AppContext = React.createContext();

// שדות שיעור לרשימות. articleContent (הטקסט של שיעור כתוב) נטען רק בדף השיעור.
const POST_FIELDS =
  "_fields=id,date,meta,title,rabbies,categories,acf.contentType,acf.url,acf.dedicatedTo,acf.audioUrl";
// שדות מאמר בתלמוד הממוזג לרשימה ולסינון. body נטען רק בדף המאמר.
const MEMUZAG_FIELDS = "_fields=id,acf.talmud,acf.masecet,acf.perek,acf.daf,acf.page";

// השיעור האחרון בכל אחד משלושת הסוגים (עיון, דף יומי, כללים)
const LAST_LESSON_CATEGORIES = { eiun: 19, dafYomi: 5, clalim: 18 };

export default function Providers({ children, initialWidth }) {
  const [selectedTopic, setSelectedTopic] = useState("");
  const [selectedRabbi, setSelectedRabbi] = useState("");

  const [lastEiun, setLastEiun] = useState(null);
  const [lastDafYomi, setLastDafYomi] = useState(null);
  const [lastClalim, setLastClalim] = useState(null);
  const [loadingLastLessons, setLoadingLastLessons] = useState(true);

  useEffect(() => {
    const latest = (category) =>
      fetch(`${WP_API}/posts?per_page=1&page=1&categories=${category}&${POST_FIELDS}`).then((res) =>
        res.json()
      );
    Promise.all([
      latest(LAST_LESSON_CATEGORIES.eiun),
      latest(LAST_LESSON_CATEGORIES.dafYomi),
      latest(LAST_LESSON_CATEGORIES.clalim),
    ])
      .then(([eiun, dafYomi, clalim]) => {
        setLastEiun(eiun);
        setLastDafYomi(dafYomi);
        setLastClalim(clalim);
      })
      .catch((error) => console.error("Error fetching last lessons:", error))
      .finally(() => setLoadingLastLessons(false));
  }, []);

  const { data: postsData, loading: loadingPosts } = useFetch(`${WP_API}/posts?per_page=100&${POST_FIELDS}`);
  const { data: categoriesData, loading: loadingCategories } = useFetch(
    `${WP_API}/categories?_fields=id,name,parent&per_page=100`
  );
  const { data: rabbiesData, loading: loadingRabbies } = useFetch(
    `${WP_API}/rabbies?_fields=id,description,name&orderby=id&order=desc&per_page=100`
  );
  const {
    data: dedicationsData,
    loading: loadingDedications,
    error: errordedications,
  } = useFetch(`${WP_API}/dedications?per_page=100`);
  const { data: newsData, loading: loadingNews } = useFetch(`${WP_API}/news?per_page=100`);
  const { data: publishData, loading: loadingPublish } = useFetch(`${WP_API}/publish?per_page=100`);
  const { data: memuzagData, loading: loadingMemuzag } = useFetch(
    `${WP_API}/memuzag?per_page=100&${MEMUZAG_FIELDS}`
  );

  const parsedVideosData = postsData ? ExtractPostsData(postsData, rabbiesData) : [];
  const videos = parsedVideosData.filter(
    (e) =>
      e.contentType.includes("video") ||
      e.contentType.includes("וידאו") ||
      e.contentType.includes("audio") ||
      e.contentType.includes("text")
  );

  const parsedLastVideos =
    lastEiun?.length > 0 && lastDafYomi?.length > 0 && lastClalim?.length > 0
      ? ExtractPostsData([lastEiun[0], lastClalim[0], lastDafYomi[0]], rabbiesData)
      : [];

  const parsedNewsData = newsData ? ExtractNewsData(newsData) : [];
  const parsedPublishData = publishData ? ExtractPublishData(publishData) : [];
  const parsedMemuzagData = memuzagData ? ExtractTalmudMemuzagData(memuzagData) : [];

  const { responsive, width } = useResponsive(initialWidth);
  const isMobile = width < 1200;
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);
  const [lessonsType, setlessonsType] = useState("עיון");
  const [lessonsFilter, setlessonsFilter] = useState({ category: "כל השיעורים" });

  return (
    <AppContext.Provider
      value={{
        colors,
        responsive,
        screenWidth: width,
        bgColors,
        animations,
        pagesList,
        isMobile,
        description,
        dailyTextsData,
        postsData,
        parsedLastVideos,
        loadingPosts,
        lastEiun,
        loadingLastEiun: loadingLastLessons,
        lastDafYomi,
        loadingLastDafYomi: loadingLastLessons,
        lastClalim,
        loadingLastClalim: loadingLastLessons,
        isMobileNavOpen,
        videos,
        categories: categoriesData || [],
        loadingCategories,
        lessonsType,
        rabbiesData,
        loadingRabbies,
        lessonsFilter,
        dedicationsData,
        loadingDedications,
        errordedications,
        parsedNewsData,
        loadingNews,
        parsedPublishData,
        loadingPublish,
        parsedMemuzagData,
        loadingMemuzag,
        setlessonsType,
        setIsMobileNavOpen,
        getCategoriesByParent,
        setlessonsFilter,
        selectedTopic,
        setSelectedTopic,
        selectedRabbi,
        setSelectedRabbi,
        useCategoryIdByName,
        useCategoryNameById,
      }}
    >
      <div className="App">{children}</div>
    </AppContext.Provider>
  );
}
