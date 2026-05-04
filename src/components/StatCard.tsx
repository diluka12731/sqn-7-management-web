"use client";

import React from "react";

interface StatCardProps {
  title: string;
  value: string | number;
  icon: React.ReactNode;
  gradient: string;
  className?: string;
}

/**
 * Reusable stat card for displaying metrics and statistics
 */
export default function StatCard({
  title,
  value,
  icon,
  gradient,
  className = "",
}: StatCardProps) {
  return (
    <div
      className={`bg-white rounded-2xl shadow-lg border border-gray-200 p-6 transform hover:scale-105 transition-all duration-200 ${className}`}
    >
      <div className="flex items-center">
        <div
          className={`w-12 h-12 bg-gradient-to-br ${gradient} rounded-xl flex items-center justify-center`}
        >
          {icon}
        </div>
        <div className="ml-4">
          <p className="text-sm font-medium text-gray-600">{title}</p>
          <p className="text-2xl font-bold text-gray-900">{value}</p>
        </div>
      </div>
    </div>
  );
}
