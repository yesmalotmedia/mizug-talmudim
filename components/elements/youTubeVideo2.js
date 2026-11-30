"use client";
// סרטון השיעור. עד הלחיצה מוצגת רק התמונה של הסרטון עם כפתור הפעלה;
// נגן יוטיוב (כ-1MB) נטען רק כשלוחצים, ואז מתחיל לנגן.
import React, { useState } from "react";
import bgColors from "../../styles/bg-colors";

const videoIdOf = (url = "") => url.match(/(?:embed\/|v=|youtu\.be\/)([a-zA-Z0-9_-]{11})/)?.[1];

function YouTubeVideo2({ url, title = "" }) {
  const [playing, setPlaying] = useState(false);
  const id = videoIdOf(url);

  const styles = {
    container: {
      maxWidth: "100%",
      padding: 20,
      margin: "10px 0",
      borderRadius: "5px",
      backgroundColor: bgColors.white,
      boxShadow: "rgba(149, 157, 165, 0.2) 0px 8px 24px",
    },
    videoWrapper: {
      position: "relative",
      width: "100%",
      paddingTop: "56.25%", // 16:9
      overflow: "hidden",
      borderRadius: "5px",
      background: "#0b1f3a",
    },
    fill: { position: "absolute", inset: 0, width: "100%", height: "100%", border: 0 },
    poster: {
      position: "absolute",
      inset: 0,
      width: "100%",
      height: "100%",
      border: 0,
      padding: 0,
      cursor: "pointer",
      background: "none",
    },
    img: { width: "100%", height: "100%", objectFit: "cover", display: "block" },
    playBtn: {
      position: "absolute",
      top: "50%",
      left: "50%",
      transform: "translate(-50%, -50%)",
      width: 76,
      height: 76,
      borderRadius: "50%",
      background: "rgba(0, 83, 160, 0.92)",
      boxShadow: "0 8px 24px rgba(0,0,0,0.35)",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
    },
  };

  if (!id) return null;

  return (
    <div style={styles.container}>
      <div style={styles.videoWrapper}>
        {playing ? (
          <iframe
            style={styles.fill}
            src={`https://www.youtube.com/embed/${id}?autoplay=1&rel=0`}
            title={title || "סרטון השיעור"}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        ) : (
          <button style={styles.poster} onClick={() => setPlaying(true)} aria-label={`ניגון הסרטון${title ? `: ${title}` : ""}`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img style={styles.img} src={`https://i.ytimg.com/vi/${id}/hqdefault.jpg`} alt="" loading="lazy" />
            <span style={styles.playBtn}>
              <svg width="30" height="30" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M8 5v14l11-7z" fill="#fff" />
              </svg>
            </span>
          </button>
        )}
      </div>
    </div>
  );
}

export default YouTubeVideo2;
