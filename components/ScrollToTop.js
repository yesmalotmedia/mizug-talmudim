"use client";
// גלילה לראש הדף בכל מעבר דף (מה שעשה OutletWrapper באתר הריאקט)
import { useEffect } from "react";
import { usePathname } from "next/navigation";

export default function ScrollToTop() {
  const pathname = usePathname();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}
