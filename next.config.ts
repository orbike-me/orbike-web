// SPDX-FileCopyrightText: 2026 Visaroy
// SPDX-License-Identifier: GPL-3.0-only
import type { NextConfig } from "next";

// Fully static export: the site can be hosted on Cloudflare Pages
// or any CDN without a Node.js server.
const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
  reactStrictMode: true,
  poweredByHeader: false,
  experimental: { globalNotFound: true }, // src/app/global-not-found.tsx: the built-in page needs inline styles, which the security policy blocks
};

export default nextConfig;
