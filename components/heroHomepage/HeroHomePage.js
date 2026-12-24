"use client";
import React, { useEffect, useState } from "react";
import styles from "./HeroHomePage.module.css";

const HeroHomePage = () => {
  // אנימציה קלה בכניסה: התמונה מתקרבת והכותרת עולה
  const [isVisible, setIsVisible] = useState(false);
  useEffect(() => {
    setIsVisible(true);
  }, []);

  return (
    <div className={`${styles.hero} ${isVisible ? styles.visible : ""}`}>
      <img className={styles.img} src="/hero1.webp" alt="" />
      <h1 className={styles.title}>
        <span className={styles.orange}>יוסף יהודה</span>
        <br />
        בית מדרש <br className={styles.mobileBreak} />
        לאיחוד <br className={styles.desktopBreak} />
        התלמודים
      </h1>
    </div>
  );
};

export default HeroHomePage;
