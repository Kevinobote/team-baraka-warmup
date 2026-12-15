import type { NextConfig } from "next";

const securityHeaders = [
  // Browsers must use HTTPS for the next two years.
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
  // Don't guess a file's type from its contents.
  { key: "X-Content-Type-Options", value: "nosniff" },
  // No other site may show ours in a frame (clickjacking).
  { key: "X-Frame-Options", value: "DENY" },
  // Other sites learn only our domain, never a list's address.
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
];

const nextConfig: NextConfig = {
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  experimental: {
    // A form sent without a connection waits and is retried, instead of crashing the page.
    useOffline: true,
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
