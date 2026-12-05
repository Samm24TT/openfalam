import type { NextConfig } from "next";

const basePath = process.env.NODE_ENV === "production" ? "/openfalam" : "";

const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  cacheComponents: false,

  basePath,
  env: { NEXT_PUBLIC_BASE_PATH: basePath },

  images: {
    unoptimized: true,
  },

  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
