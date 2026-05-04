'use client';

import React from 'react';
import Link from 'next/link';
import { Menu, X, Plane } from 'lucide-react';

interface HeaderProps {
  className?: string;
}

export default function Header({ className = '' }: HeaderProps) {
  const [isMenuOpen, setIsMenuOpen] = React.useState(false);

  return (
    <header className={`bg-gradient-to-r from-slate-900 via-blue-900 to-slate-900 text-white sticky top-0 z-50 border-b border-blue-700/50 ${className}`}>
      <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
        {/* Logo & Title */}
        <Link href="/" className="flex items-center gap-4 group">
          <div className="w-12 h-12 bg-blue-500 rounded-lg flex items-center justify-center group-hover:bg-blue-400 transition-colors flex-shrink-0">
            <Plane size={28} className="text-white" />
          </div>
          <div className="hidden sm:block">
            <h1 className="font-bold text-xl leading-tight">Aeronautical Engineering</h1>
            <p className="text-blue-300 text-xs font-semibold tracking-wider">HUMAN RESOURCES MANAGEMENT SYSTEM</p>
          </div>
        </Link>

        {/* Desktop Menu */}
        <nav className="hidden md:flex items-center gap-8">
          <Link href="/dashboard" className="hover:text-blue-300 transition-colors font-medium">Dashboard</Link>
          <Link href="/admin/users" className="hover:text-blue-300 transition-colors font-medium">Employees</Link>
          <Link href="/command-dashboard" className="hover:text-blue-300 transition-colors font-medium">Reports</Link>
        </nav>

        {/* Mobile Menu Button */}
        <button
          className="md:hidden p-2 hover:bg-white/10 rounded-lg transition-colors"
          onClick={() => setIsMenuOpen(!isMenuOpen)}
        >
          {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Mobile Menu */}
      {isMenuOpen && (
        <div className="md:hidden bg-slate-800/95 border-t border-blue-500/30">
          <nav className="max-w-7xl mx-auto px-6 py-4 flex flex-col gap-4">
            <Link href="/dashboard" className="hover:text-blue-300 transition-colors py-2 font-medium">Dashboard</Link>
            <Link href="/admin/users" className="hover:text-blue-300 transition-colors py-2 font-medium">Employees</Link>
            <Link href="/command-dashboard" className="hover:text-blue-300 transition-colors py-2 font-medium">Reports</Link>
          </nav>
        </div>
      )}
    </header>
  );
}
