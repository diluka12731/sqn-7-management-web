'use client';

import React from 'react';
import Link from 'next/link';
import { Squadron } from '@/data/squadrons';

interface SquadronCardProps {
  squadron: Squadron;
}

export default function SquadronCard({ squadron }: SquadronCardProps) {
  return (
    <Link href={squadron.href}>
      <div className={`${squadron.bgColor} rounded-2xl p-6 border-2 border-gray-200 hover:border-blue-400 transition-all duration-300 hover:shadow-lg hover:scale-105 cursor-pointer h-full flex flex-col`}>
        {/* Icon */}
        <div className="text-5xl mb-4">{squadron.icon}</div>
        
        {/* Squadron Name */}
        <h3 className="text-lg font-bold text-slate-900 mb-3 leading-snug">{squadron.name}</h3>
        
        {/* Description */}
        <p className="text-slate-600 text-sm leading-relaxed line-clamp-3">{squadron.description}</p>
      </div>
    </Link>
  );
}
