"use client";

import React from "react";

interface CardProps {
  children: React.ReactNode;
  className?: string;
  hover?: boolean;
  shadow?: "sm" | "md" | "lg" | "xl";
}

/**
 * Reusable card component for consistent content containers
 */
export default function Card({
  children,
  className = "",
  hover = false,
  shadow = "lg",
}: CardProps) {
  const shadowClass = {
    sm: "shadow-sm",
    md: "shadow-md",
    lg: "shadow-lg",
    xl: "shadow-xl",
  }[shadow];

  const hoverClass = hover ? "transform hover:scale-105 transition-all duration-200" : "";

  return (
    <div
      className={`bg-white rounded-2xl border border-gray-200 ${shadowClass} ${hoverClass} ${className}`}
    >
      {children}
    </div>
  );
}
