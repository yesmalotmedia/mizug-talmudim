"use client";
import React from "react";
import styles from "./GallerySection.module.css";

const IMAGES = [
  { src: "/gallery1.jpg", area: "a" },
  { src: "/gallery2.jpg", area: "b" },
  { src: "/gallery3.webp", area: "c" },
  { src: "/gallery4.webp", area: "d" },
];

const GallerySection = () => (
  <section className={styles.section} aria-label="תמונות מבית המדרש">
    <div className={styles.grid}>
      {IMAGES.map((image) => (
        <img
          key={image.src}
          className={`${styles.img} ${styles[image.area]}`}
          src={image.src}
          alt="לימוד בבית המדרש"
          loading="lazy"
        />
      ))}
    </div>
  </section>
);

export default GallerySection;
