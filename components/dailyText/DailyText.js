"use client";
import React, { useContext, useState, useEffect } from "react";
import { AppContext } from "@/app/providers";
import styles from "./DailyText.module.css";

const DailyText = () => {
  const { dailyTextsData } = useContext(AppContext);
  const [currentText, setCurrentText] = useState(0);

  // ציטוט חדש כל 10 שניות (כמו משך האנימציה)
  useEffect(() => {
    const intervalId = setInterval(() => {
      setCurrentText((prev) => (prev + 1) % dailyTextsData.length);
    }, 10000);
    return () => clearInterval(intervalId);
  }, [dailyTextsData.length]);

  const item = dailyTextsData[currentText];
  return (
    <section className={styles.section} aria-label="ציטוט">
      <img className={styles.bg} src="/bg-book.webp" alt="" />
      <div className={styles.quote} key={currentText}>
        <div className={styles.text}>{item.text}</div>
        <div className={styles.source}>{item.source}</div>
      </div>
    </section>
  );
};

export default DailyText;
