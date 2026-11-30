"use client";
import React, { useContext } from "react";
import { AppContext } from "@/app/providers";

const MenuBtn = ({ opacity }) => {
  const { colors, bgColors, isMobile } = useContext(AppContext);

  const style = {
    width: 40,
    height: 40,
    opacity,
  };
  return <img style={style} src="/menu.webp" />;
};

export default MenuBtn;
