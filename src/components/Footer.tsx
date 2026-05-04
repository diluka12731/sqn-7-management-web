"use client";

export interface FooterProps {
  className?: string;
}

export default function Footer({ className = "" }: FooterProps) {
  const currentYear = new Date().getFullYear();

  return (
    <footer className={`bg-slate-900 text-slate-400 border-t border-slate-700 mt-16 ${className}`}>
      <div className="max-w-7xl mx-auto px-8 py-8 text-center text-sm">
        <p>
          © {currentYear} Aeronautical Engineering Human Resources Management System. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
