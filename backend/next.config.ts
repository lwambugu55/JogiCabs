import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Emits .next/standalone/server.js — a plain Node entry file that Phusion
  // Passenger (Truehost's cPanel Node.js App manager) can require() directly,
  // since Passenger can't shell out to the `next start` CLI.
  output: 'standalone',
};

export default nextConfig;
