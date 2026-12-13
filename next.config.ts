import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  // output: "standalone",
  devIndicators: false,
  experimental: {
    viewTransition: true,
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
      },
      // TODO: delete
      {
        protocol: "https",
        hostname: "media.wired.com",
        pathname: "/photos/**",
      },
    ],
  },
  turbopack: {
    // ...
  },
};

export default nextConfig;
