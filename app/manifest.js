export default function manifest() {
  return {
    name: "צדקו יחדיו - בית מדרש לאיחוד התלמודים",
    short_name: "צדקו יחדיו",
    lang: "he",
    dir: "rtl",
    start_url: "/",
    display: "standalone",
    theme_color: "#0053a0",
    background_color: "#ffffff",
    icons: [
      { src: "/logo192.png", sizes: "192x192", type: "image/png" },
      { src: "/logo512.png", sizes: "512x512", type: "image/png" },
    ],
  };
}
