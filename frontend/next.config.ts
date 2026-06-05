import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* output: 'export', */
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
// Cache invalidated to fix firebase SSR timeout
