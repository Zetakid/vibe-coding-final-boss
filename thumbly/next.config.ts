import type { NextConfig } from "next";
import path from "node:path";

// Set only by the GitHub Pages workflow (e.g. /vibe-coding-final-boss/thumbly). Unset locally, so `npm run dev`
// and a normal `npm run build` behave exactly as before.
const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
const exporting = basePath !== "";

const nextConfig: NextConfig = {
  output: exporting ? "export" : undefined, // fully static: no server needed
  basePath,
  trailingSlash: exporting, // /editor/ -> editor/index.html, which static hosts serve reliably
  images: { unoptimized: exporting },
  // A stray lockfile exists in the parent folder; pin the project root here.
  turbopack: { root: path.resolve(__dirname) },
};

export default nextConfig;
