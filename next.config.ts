import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  eslint: {
    ignoreDuringBuilds: true
  },
  images: {
    domains: ["trident.ac.in"], // add the domain of your external images
  },
};

export default nextConfig;
