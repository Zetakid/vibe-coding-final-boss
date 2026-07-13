import type { NextConfig } from "next";

/**
 * Only set in the GitHub Pages deploy workflow (to `/vibe-coding-final-boss/prismshot`)
 * — left unset for `next dev` and every other build, so local development keeps
 * running at the plain `localhost:3000/...` paths it always has. Static export +
 * a basePath only make sense together (GitHub Pages serves this repo from a
 * sub-path, and there's no Node server there to do anything dynamic), so both
 * are gated on the same variable rather than two separate ones that could drift
 * out of sync.
 */
const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

const nextConfig: NextConfig = {
  transpilePackages: ["@prismshot/ui"],
  reactStrictMode: true,
  images: { unoptimized: true },
  ...(basePath
    ? {
        output: "export",
        basePath,
        assetPrefix: basePath,
        trailingSlash: true,
      }
    : {}),
  webpack: (config, { isServer, webpack }) => {
    if (!isServer) {
      // pptxgenjs (PPTX export) ships an "exports" map that shadows its own
      // "browser" field, so unused Node-only code paths (guarded internally,
      // never reached in the browser) still resolve statically here. Webpack
      // errors on the bare "node:" scheme before `resolve.fallback` even
      // gets a chance to run, so strip the scheme first, then stub the
      // now-bare core modules out for the client bundle.
      config.plugins.push(
        new webpack.NormalModuleReplacementPlugin(/^node:/, (resource: { request: string }) => {
          resource.request = resource.request.replace(/^node:/, "");
        }),
      );
      config.resolve.fallback = {
        ...config.resolve.fallback,
        fs: false,
        https: false,
        path: false,
        os: false,
      };
    }
    return config;
  },
};

export default nextConfig;
