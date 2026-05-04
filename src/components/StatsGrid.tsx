'use client';

import React from 'react';

interface Stat {
  label: string;
  value: string;
  icon: string;
}

interface StatsGridProps {
  stats: Stat[];
  className?: string;
}

export default function StatsGrid({ stats, className = '' }: StatsGridProps) {
  return (
    <div className={`max-w-7xl mx-auto px-6 py-8 ${className}`}>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, index) => (
          <div
            key={index}
            className="bg-white rounded-xl shadow-md p-6 hover:shadow-lg hover:scale-105 transition-all duration-300 border border-gray-100"
          >
            <div className="flex items-center gap-4">
              <div className="text-4xl">{stat.icon}</div>
              <div className="flex-1">
                <p className="text-gray-600 text-sm font-medium">{stat.label}</p>
                <p className="text-2xl font-bold text-slate-900">{stat.value}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
