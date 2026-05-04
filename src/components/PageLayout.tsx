"use client";

import React from "react";
import PageHeader, { type PageHeaderProps } from "./PageHeader";
import NavigationTabs, { type NavLink } from "./NavigationTabs";
import Footer, { type FooterProps } from "./Footer";

interface PageLayoutProps {
  headerProps?: Omit<PageHeaderProps, "children">;
  navLinks?: NavLink[];
  showFooter?: boolean;
  footerProps?: FooterProps;
  children: React.ReactNode;
  className?: string;
}

export default function PageLayout({
  headerProps,
  navLinks,
  showFooter = true,
  footerProps,
  children,
  className = "",
}: PageLayoutProps) {
  return (
    <div className={`min-h-screen flex flex-col bg-gray-50 ${className}`}>
      {/* Header */}
      {headerProps && <PageHeader {...headerProps} />}

      {/* Navigation */}
      {navLinks && navLinks.length > 0 && <NavigationTabs links={navLinks} />}

      {/* Main Content */}
      <main className="flex-1">{children}</main>

      {/* Footer */}
      {showFooter && <Footer {...(footerProps || {})} />}
    </div>
  );
}
