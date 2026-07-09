import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: ["@prismshot/ui"],
  reactStrictMode: true,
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
