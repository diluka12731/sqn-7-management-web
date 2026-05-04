"use client";

import Image, { type ImageProps } from "next/image";

const brandAssets = {
  logo: {
    src: "/logo.webp",
    alt: "Smart Access Safe Operations Logo",
  },
  badge: {
    src: "/sqr-02-logo.webp",
    alt: "No. 02 Squadron Badge",
  },
  suh: {
    src: "/SUH.webp",
    alt: "Bell 212",
  },
  sht: {
    src: "/SHT.webp",
    alt: "SHT - Bell 206",
  },
  lineTeamHut: {
    src: "/Line-team-hut.webp",
    alt: "Line Team Hut",
  },
  others: {
    src: "/others.webp",
    alt: "Other",
  },
} as const;

export type BrandImageKind = keyof typeof brandAssets;

export interface BrandImageProps
  extends Omit<
    ImageProps,
    "src" | "alt" | "width" | "height" | "sizes" | "quality"
  > {
  kind: BrandImageKind;
  width: number;
  height: number;
  alt?: string;
  sizes?: string;
  className?: string;
  priority?: boolean;
}

export default function BrandImage({
  kind,
  width,
  height,
  alt,
  sizes,
  className,
  priority,
  ...props
}: BrandImageProps) {
  const asset = brandAssets[kind];

  return (
    <Image
      src={asset.src}
      alt={alt ?? asset.alt}
      width={width}
      height={height}
      sizes={sizes ?? `${width}px`}
      className={className}
      priority={priority}
      {...props}
    />
  );
}