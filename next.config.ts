import type { NextConfig } from "next";

// The backend is a separate service. The browser talks to it through /api/*
// on this origin, so the session cookie stays first-party and no CORS is needed.
const API_URL = process.env.API_URL ?? "http://127.0.0.1:4000";

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
];

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  poweredByHeader: false,
  devIndicators: false,
  experimental: {
    // The family dashboard is client-rendered behind a session, so its layouts
    // gate on client data. Validate instant navigation only where a segment
    // opts in with an explicit `instant` export.
    instantInsights: { validationLevel: "manual-warning" },
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async rewrites() {
    return [{ source: "/api/:path*", destination: `${API_URL}/:path*` }];
  },
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      // The family dashboard must never be framed (clickjacking).
      { source: "/dashboard/:path*", headers: [{ key: "X-Frame-Options", value: "DENY" }] },
      { source: "/sw.js", headers: [{ key: "Cache-Control", value: "no-cache" }] },
    ];
  },
};

export default nextConfig;
