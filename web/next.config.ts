import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // three / drei / rapier ship modern ESM; let Next transpile them for older targets.
  transpilePackages: ["three"],
  async headers() {
    return [
      {
        // GLB, Draco decoder and fallback stills are content-addressed by name; cache hard.
        source: "/(models|draco|fallback)/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
      },
    ];
  },
};

export default nextConfig;
