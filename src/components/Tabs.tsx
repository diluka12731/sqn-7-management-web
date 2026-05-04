"use client";

import React from "react";

interface TabsProps {
  tabs: Array<{ label: string; id: string; icon?: React.ReactNode }>;
  activeTab: string;
  onTabChange: (tabId: string) => void;
  variant?: "default" | "pills" | "underline";
  className?: string;
}

export default function Tabs({
  tabs,
  activeTab,
  onTabChange,
  variant = "default",
  className = "",
}: TabsProps) {
  if (variant === "underline") {
    return (
      <div className={`border-b border-gray-200 ${className}`}>
        <div className="flex gap-8">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => onTabChange(tab.id)}
              className={`
                px-4 py-3 font-medium text-sm transition-colors border-b-2
                flex items-center gap-2
                ${
                  activeTab === tab.id
                    ? "border-blue-600 text-blue-600"
                    : "border-transparent text-gray-600 hover:text-gray-900"
                }
              `}
            >
              {tab.icon && <span>{tab.icon}</span>}
              {tab.label}
            </button>
          ))}
        </div>
      </div>
    );
  }

  if (variant === "pills") {
    return (
      <div className={`flex gap-2 rounded-2xl bg-slate-100 p-2 ${className}`}>
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => onTabChange(tab.id)}
            className={`
              px-4 py-2 rounded-xl font-medium text-sm transition-all
              flex items-center gap-2
              ${
                activeTab === tab.id
                  ? "bg-white text-slate-900 shadow-md border border-slate-200"
                  : "text-slate-600 hover:text-slate-900"
              }
            `}
          >
            {tab.icon && <span>{tab.icon}</span>}
            {tab.label}
          </button>
        ))}
      </div>
    );
  }

  return (
    <div className={`flex gap-4 ${className}`}>
      {tabs.map((tab) => (
        <button
          key={tab.id}
          onClick={() => onTabChange(tab.id)}
          className={`
            px-4 py-2 rounded-lg font-medium transition-all
            flex items-center gap-2
            ${
              activeTab === tab.id
                ? "bg-blue-100 text-blue-700"
                : "text-gray-600 hover:bg-gray-100"
            }
          `}
        >
          {tab.icon && <span>{tab.icon}</span>}
          {tab.label}
        </button>
      ))}
    </div>
  );
}
