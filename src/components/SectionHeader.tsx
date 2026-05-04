"use client";

import React from "react";

interface SectionHeaderProps {
  title: string;
  subtitle?: string;
  icon?: React.ReactNode;
  gradient?: string;
  className?: string;
}

/**
 * Reusable section header component for internal page sections
 * Used within pages for consistent section styling
 */
export default function SectionHeader({
  title,
  subtitle,
  icon,
  gradient = "from-blue-600 to-indigo-600",
  className = "",
}: SectionHeaderProps) {
  return (
    <div
      className={`bg-gradient-to-r ${gradient} px-8 py-6 ${className}`}
    >
      <div className="flex items-center justify-center space-x-3">
        {icon && (
          <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
            {icon}
          </div>
        )}
        <div className="text-center">
          <h1 className="text-2xl font-bold text-white">
            {title}
          </h1>
          {subtitle && (
            <p className="text-blue-100 text-sm">
              {subtitle}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
