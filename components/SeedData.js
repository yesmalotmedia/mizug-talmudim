"use client";
// רשימות שהשרת כבר טען (app/BeitHamidrash/page.js, app/page.js), עד שהדפדפן טוען את שלו.
// הקומפוננטות הקיימות קוראות את videos ו-parsedLastVideos מה-Context של האתר; כאן הן מקבלות אותם
// כבר בטעינה הראשונה, כך שהרשימה מופיעה מיד (וגוגל רואה אותה) במקום סימן טעינה.
import { useContext } from "react";
import { AppContext } from "@/app/providers";

export default function SeedData({ videos, lastVideos, children }) {
  const ctx = useContext(AppContext);
  const value = { ...ctx };
  if (videos?.length && !ctx.videos?.length) {
    value.videos = videos;
    value.loadingPosts = false;
  }
  if (lastVideos?.length && !ctx.parsedLastVideos?.length) {
    value.parsedLastVideos = lastVideos;
    value.loadingLastEiun = false;
    value.loadingLastDafYomi = false;
    value.loadingLastClalim = false;
  }
  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}
