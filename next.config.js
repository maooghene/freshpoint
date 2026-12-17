/** @type {import('next').NextConfig} */
const nextConfig = {
  // Browser-side protections sent with every response.
  poweredByHeader: false,
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "Strict-Transport-Security", value: "max-age=31536000" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Content-Security-Policy", value: "frame-ancestors 'self'" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=()" },
        ],
      },
    ];
  },

  // ── 1️⃣ GLOBAL STORAGE REMOTE PATTERNS WHITELIST ──
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "freshpoint.com.ng",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "ik.imagekit.io",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "**.imagekit.io",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "clerk.com",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "images.clerk.dev",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "lh3.googleusercontent.com",
        pathname: "/**",
      },
    ],
  },

  // ── 2️⃣ FIXED Root-Level EXPERIMENTAL NEXT.JS SETTINGS ──
  experimental: {
    serverActions: {
      bodySizeLimit: "6mb",
    },
  },
};

// eslint-disable-next-line @typescript-eslint/no-require-imports
const { withSentryConfig } = require("@sentry/nextjs/config");

// Sentry wraps the build so errors point at your real source lines. Uploading
// source maps needs SENTRY_AUTH_TOKEN (set it in Vercel); without it the build
// still works and only the readable stack traces are missing.
module.exports = withSentryConfig(nextConfig, {
  org: process.env.SENTRY_ORG || "mao-dev",
  project: process.env.SENTRY_PROJECT,
  authToken: process.env.SENTRY_AUTH_TOKEN,
  silent: !process.env.CI,
  widenClientFileUpload: true,
});
