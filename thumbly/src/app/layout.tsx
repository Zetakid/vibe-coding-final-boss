import type { Metadata, Viewport } from "next";
import { FONTS_HREF } from "@/editor/presets";
import "./globals.css";

export const metadata: Metadata = {
  title: "Thumbly · Reels cover maker",
  description: "Make Instagram Reels covers that are cropped right, readable at phone size and on brand. Runs in your browser.",
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover" };



export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link rel="stylesheet" href={FONTS_HREF} />
      </head>
      <body>{children}</body>
    </html>
  );
}
