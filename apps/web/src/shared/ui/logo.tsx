"use client";

import { cn } from "@prismshot/ui";
import * as React from "react";

/**
 * Original Prismshot mark: a prism refracting a beam into the brand spectrum.
 * (Our own branding is original by design; third-party brand icons come from thesvg.org.)
 */
export function PrismshotMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn("size-6", className)}
      aria-hidden
    >
      <defs>
        <linearGradient id="ps-spectrum" x1="16" y1="16" x2="32" y2="16" gradientUnits="userSpaceOnUse">
          <stop stopColor="#d97706" />
          <stop offset="0.5" stopColor="#f5a623" />
          <stop offset="1" stopColor="#fde68a" />
        </linearGradient>
      </defs>
      {/* incoming beam */}
      <path d="M1 16h9" stroke="currentColor" strokeOpacity="0.5" strokeWidth="2" strokeLinecap="round" />
      {/* prism */}
      <path
        d="M16 5.5 24.5 22a1.5 1.5 0 0 1-1.33 2.2H8.83A1.5 1.5 0 0 1 7.5 22L16 5.5Z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      {/* refracted spectrum */}
      <path d="M20 13.5 30 8.5" stroke="url(#ps-spectrum)" strokeWidth="2" strokeLinecap="round" />
      <path d="M21.5 17H31" stroke="url(#ps-spectrum)" strokeWidth="2" strokeLinecap="round" />
      <path d="M20.5 20.5 30 25" stroke="url(#ps-spectrum)" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2 font-semibold tracking-tight", className)}>
      <PrismshotMark />
      Prismshot
    </span>
  );
}

/**
 * Third-party brand icon served from the open theSVG library (thesvg.org).
 * Hides itself if the slug/variant doesn't exist, so unknown icons never break layout.
 */
export function BrandIcon({
  slug,
  variant = "light",
  className,
  alt,
}: {
  slug: string;
  variant?: "default" | "light" | "dark" | "color" | "mono";
  className?: string;
  alt?: string;
}) {
  const [failed, setFailed] = React.useState(false);
  React.useEffect(() => setFailed(false), [slug, variant]);
  if (failed) return null;
  return (
    // eslint-disable-next-line @next/next/no-img-element -- external SVG, next/image adds nothing
    <img
      src={`https://thesvg.org/icons/${slug}/${variant}.svg`}
      alt={alt ?? `${slug} logo`}
      // Eager: these are tiny SVGs, and lazy-loading defers forever inside
      // absolutely-positioned containers (Chrome visibility heuristic).
      className={cn("size-4", className)}
      onError={() => setFailed(true)}
    />
  );
}
