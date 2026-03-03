import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Required for Docker multi-stage build — produces a minimal standalone server
  output: "standalone",
  images: {
    unoptimized: true,
    remotePatterns: [
      { protocol: 'https', hostname: 'upload.wikimedia.org' },
      { protocol: 'https', hostname: 'assets.nflxext.com' },
      { protocol: 'https', hostname: 'ih0.redbubble.net' },
      { protocol: 'https', hostname: 'image.tmdb.org' },
      { protocol: 'https', hostname: 'images.pexels.com' },
      { protocol: 'https', hostname: 'images.unsplash.com' },
      { protocol: 'https', hostname: '**.wallpapercave.com' },
      { protocol: 'https', hostname: 'wallpapercave.com' },
    ],
  },
};

export default nextConfig;
