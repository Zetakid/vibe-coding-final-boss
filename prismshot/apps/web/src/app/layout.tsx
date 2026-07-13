import type { Metadata, Viewport } from "next";
import { Instrument_Sans, JetBrains_Mono } from "next/font/google";

import "./globals.css";
import { PluginBootstrapClient } from "@/shared/ui/plugin-bootstrap-client";
import { ServiceWorkerRegistrar } from "@/shared/ui/service-worker-registrar";

const sans = Instrument_Sans({
  subsets: ["latin"],
  variable: "--font-geist-sans",
  display: "swap",
});

const mono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-geist-mono",
  display: "swap",
});

// Explicitly prefixed rather than left root-relative — same reasoning as the
// service worker registration below: this app is also served from a GitHub
// Pages sub-path in production, and these two metadata fields are the only
// asset references in the app that go through this exact string form.
const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

export const metadata: Metadata = {
  title: {
    default: "Prismshot — Beautiful code, refracted",
    template: "%s · Prismshot",
  },
  description:
    "Open-source platform for beautiful code snippet graphics, animated code presentations, and developer visuals.",
  manifest: `${basePath}/manifest.json`,
  icons: {
    icon: `${basePath}/icon.svg`,
    apple: `${basePath}/icons/icon-192.png`,
  },
};

export const viewport: Viewport = {
  themeColor: "#131316",
};

/**
 * Applies the saved theme class before paint, on every route — not just the
 * editor. Inline + synchronous so there's no flash of the wrong theme and no
 * hydration mismatch (the class is already present when React attaches).
 */
const THEME_INIT_SCRIPT = `(function(){try{if(localStorage.getItem("prismshot:theme")==="light"){document.documentElement.classList.add("light")}}catch(e){}})()`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning className={`${sans.variable} ${mono.variable}`}>
      {/* suppressHydrationWarning is needed on BOTH nodes below — it only
          suppresses mismatches on the exact element it's applied to, and browser
          extensions (ad/popup blockers, dev tools like LocatorJS) tamper with
          <head> in more than one way: LocatorJS sets a data-locator-hook-*
          attribute directly on <head> itself, while others inject an extra
          <script> as a child. Neither is an app bug. */}
      <head suppressHydrationWarning>
        <script suppressHydrationWarning dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="min-h-dvh antialiased">
        <PluginBootstrapClient />
        {children}
        <ServiceWorkerRegistrar />
      </body>
    </html>
  );
}
