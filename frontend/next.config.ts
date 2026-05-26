import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  allowedDevOrigins: [
    'localhost:3000',
    'localhost:3001',
    '127.0.0.1:3000',
    '127.0.0.1:3001',
    '10.110.38.55:3000',
    '10.110.38.55:3001',
  ],
};

export default nextConfig;
