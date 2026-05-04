"use client";

import Image from "next/image";

export interface PageHeaderProps {
  title?: string;
  children?: React.ReactNode;
  centerContent?: React.ReactNode;
  showLogo?: boolean;
  showBadge?: boolean;
  variant?: "default" | "compact";
}

export default function PageHeader({
  title,
  children,
  centerContent,
  showLogo = true,
  showBadge = true,
  variant = "default",
}: PageHeaderProps) {
  const isCompact = variant === "compact";
  const logoWidth = isCompact ? 80 : 120;
  const logoHeight = isCompact ? 80 : 120;

  return (
    <div className={`bg-black text-white ${isCompact ? "py-4" : "pt-4"} px-8 flex items-center ${isCompact ? "justify-between" : "justify-between"}`}>
      {/* Left Logo */}
      {showLogo && (
        <div className="flex items-center space-x-4 flex-shrink-0">
          <Image
            src="/logo.jpeg"
            alt="Smart Access Safe Operation Logo"
            width={logoWidth}
            height={logoHeight}
            className="object-contain"
          />
        </div>
      )}

      {/* Center Title/Content */}
      <div className={`flex-1 flex items-center ${isCompact ? "justify-center" : "justify-center"}`}>
        {centerContent ? (
          centerContent
        ) : children ? (
          <div
            className={`${
              isCompact
                ? "text-2xl md:text-3xl"
                : "text-4xl md:text-5xl lg:text-6xl max-w-xl"
            } font-bold bg-gradient-to-r from-blue-400 via-purple-400 to-blue-400 bg-clip-text text-transparent tracking-wide text-center`}
          >
            {children}
          </div>
        ) : (
          <h1
            className={`${
              isCompact
                ? "text-2xl md:text-3xl"
                : "text-4xl md:text-5xl lg:text-6xl max-w-xl"
            } font-bold bg-gradient-to-r from-blue-400 via-purple-400 to-blue-400 bg-clip-text text-transparent tracking-wide text-center`}
          >
            {title}
          </h1>
        )}
      </div>

      {/* Right Squadron Badge and Info */}
      {showBadge && (
        <div className="flex items-center space-x-4 flex-shrink-0">
          <Image
            src="/airforce-logo.png"
            alt="Squadron Badge"
            width={isCompact ? 80 : 150}
            height={isCompact ? 80 : 150}
            className="object-contain"
          />
          {!isCompact && (
            <div className="text-right">
              <div className="text-3xl md:text-5xl flex-nowrap font-bold">NO 07</div>
              <div className="text-xs font-semibold">HELICOPTER SQUADRON</div>
              <div className="text-xs font-semibold">SLAF BASE</div>
              <div className="text-xs font-semibold">HINGURAKGODA</div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
