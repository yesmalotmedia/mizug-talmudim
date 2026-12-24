"use client";
import React, { useContext } from "react";
import { AppContext } from "@/app/providers";
import styles from "./DedicationSection.module.css";

const DedicationSection = () => {
  const { dedicationsData } = useContext(AppContext);
  const text = Array.isArray(dedicationsData) && dedicationsData[0]?.title?.rendered
    ? dedicationsData[0].title.rendered
    : "לרפואת ";

  return (
    <section className={styles.section}>
      <p className={styles.text}>{`הלימוד מוקדש ${text}`}</p>
    </section>
  );
};

export default DedicationSection;
