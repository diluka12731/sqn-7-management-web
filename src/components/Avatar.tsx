"use client";

import React from "react";

interface AvatarProps {
  src?: string;
  name: string;
  size?: "sm" | "md" | "lg" | "xl";
  status?: "online" | "offline" | "away";
  className?: string;
}

export default function Avatar({
  src,
  name,
  size = "md",
  status,
  className = "",
}: AvatarProps) {
  const sizeMap = {
    sm: "w-8 h-8 text-xs",
    md: "w-12 h-12 text-sm",
    lg: "w-16 h-16 text-lg",
    xl: "w-24 h-24 text-2xl",
  };

  const statusIcon = {
    online: "bg-green-500",
    offline: "bg-gray-500",
    away: "bg-yellow-500",
  };

  return (
    <div className={`relative inline-block ${className}`}>
      {src ? (
        <img
          src={src}
          alt={name}
          className={`${sizeMap[size]} rounded-full object-cover border-2 border-gray-200`}
        />
      ) : (
        <div
          className={`
            ${sizeMap[size]}
            rounded-full bg-gradient-to-br from-blue-500 to-purple-600
            flex items-center justify-center text-white font-bold
            border-2 border-gray-200
          `}
        >
          {name.charAt(0).toUpperCase()}
        </div>
      )}
      {status && (
        <div
          className={`
            absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-white
            ${statusIcon[status]}
          `}
        />
      )}
    </div>
  );
}
