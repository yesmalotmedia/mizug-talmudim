import { useState, useEffect } from "react";

// initialWidth: רוחב משוער מהשרת (לפי סוג המכשיר), עד שהדפדפן מודד את הרוחב האמיתי.
// כך הדף נבנה בשרת כבר בפריסה הנכונה לטלפון או למחשב.
const useResponsive = (initialWidth = 1280) => {
  const [width, setWidth] = useState(initialWidth);

  useEffect(() => {
    const handleResize = () => setWidth(window.innerWidth);
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const responsive = (desktopValue, tabletValue, mobileValue) => {
    if (width <= 768) return mobileValue;
    if (width <= 1024) return tabletValue;
    return desktopValue;
  };

  return { width, responsive };
};

export default useResponsive;
