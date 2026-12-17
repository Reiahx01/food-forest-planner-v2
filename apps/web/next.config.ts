import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Workspace packages ship TypeScript source; transpile them once, here.
  transpilePackages: ["@ffp/core", "@ffp/data", "@ffp/theme", "@ffp/ui"],
  // sharp is a native server dependency; keep it external to the bundle.
  serverExternalPackages: ["sharp"],
};

export default nextConfig;
