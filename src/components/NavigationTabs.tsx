"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export interface NavLink {
  label: string;
  href: string;
  icon?: React.ReactNode;
}

interface NavigationTabsProps {
  links: NavLink[];
  variant?: "default" | "horizontal" | "minimal";
  className?: string;
}

export default function NavigationTabs({
  links,
  variant = "default",
  className = "",
}: NavigationTabsProps) {
  const pathname = usePathname();

  const isActive = (href: string) => {
    if (href === "/" && pathname === "/") return true;
    if (href !== "/" && pathname.startsWith(href)) return true;
    return false;
  };

  if (variant === "minimal") {
    return (
      <nav className={`${className}`}>
        <div className="flex items-center space-x-8 text-white py-2 px-8">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`px-4 py-2 text-lg font-semibold transition-colors ${
                isActive(link.href)
                  ? "text-blue-400 border-b-2 border-blue-400"
                  : "hover:text-blue-400"
              }`}
            >
              {link.label}
            </Link>
          ))}
        </div>
      </nav>
    );
  }

  return (
    <nav className={`text-white bg-black border-b border-gray-700 ${className}`}>
      <div className="max-w-7xl mx-auto flex items-center space-x-8 py-4 px-8">
        {links.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className={`px-4 py-2 text-lg font-semibold transition-colors flex items-center gap-2 ${
              isActive(link.href)
                ? "text-blue-400 border-b-2 border-blue-400"
                : "hover:text-blue-400"
            }`}
          >
            {link.icon && <span>{link.icon}</span>}
            {link.label}
          </Link>
        ))}
      </div>
    </nav>
  );
}
