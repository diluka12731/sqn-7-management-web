"use client";

import React from "react";
import { AlertCircle, CheckCircle2, Info, AlertTriangle } from "lucide-react";

interface BadgeProps {
  variant?: "default" | "success" | "danger" | "warning" | "info";
  size?: "sm" | "md" | "lg";
  icon?: boolean;
  icon2?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  animate?: boolean;
}

export default function Badge({
  variant = "default",
  size = "md",
  icon = false,
  icon2,
  children,
  className = "",
  animate = false,
}: BadgeProps) {
  const variantStyles = {
    default: "bg-gray-100 text-gray-800 border border-gray-200",
    success: "bg-green-100 text-green-800 border border-green-200",
    danger: "bg-red-100 text-red-800 border border-red-200",
    warning: "bg-yellow-100 text-yellow-800 border border-yellow-200",
    info: "bg-blue-100 text-blue-800 border border-blue-200",
  };

  const sizeStyles = {
    sm: "px-2 py-1 text-xs",
    md: "px-3 py-1 text-sm",
    lg: "px-4 py-2 text-base",
  };

  const iconMap = {
    default: <AlertCircle className="w-4 h-4" />,
    success: <CheckCircle2 className="w-4 h-4" />,
    danger: <AlertTriangle className="w-4 h-4" />,
    warning: <AlertTriangle className="w-4 h-4" />,
    info: <Info className="w-4 h-4" />,
  };

  return (
    <span
      className={`
        inline-flex items-center gap-2 rounded-full font-medium
        ${variantStyles[variant]}
        ${sizeStyles[size]}
        ${animate ? "animate-pulse" : ""}
        ${className}
      `}
    >
      {icon2 || (icon && iconMap[variant])}
      {children}
    </span>
  );
}
