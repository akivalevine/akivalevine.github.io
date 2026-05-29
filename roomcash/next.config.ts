import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Allow larger base64 image payloads to be posted to the analyze route.
  experimental: {
    serverActions: {
      bodySizeLimit: "10mb",
    },
  },
};

export default nextConfig;
