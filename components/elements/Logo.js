"use client";
import React from "react";
import { useNavigate } from "@/lib/router";

const Logo = ({ style }) => {
  const navigate = useNavigate();

  return (
    <img
      onClick={() => navigate("/")}
      style={style}
      src="/mizug-logo-transparency.svg"
      alt="logo"
    />
  );
};

export default Logo;
