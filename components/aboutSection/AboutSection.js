"use client";
import React from "react";
import aboutUsSectionData from "../../data/aboutUsSectionData";
import styles from "./AboutSection.module.css";

const AboutSection = () => (
  <section className={styles.section} aria-labelledby="about-title">
    <div className={styles.inner}>
      <div className={styles.titleBlock}>
        <img className={styles.book} src="/book-img.png" alt="" />
        <h2 id="about-title" className={styles.title}>
          אין תורה <br /> כתורת ארץ ישראל
        </h2>
      </div>
      <div className={styles.card} dangerouslySetInnerHTML={{ __html: aboutUsSectionData }} />
    </div>
  </section>
);

export default AboutSection;
