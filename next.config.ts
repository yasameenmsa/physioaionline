import type { NextConfig } from "next";
import createNextIntlPlugin from 'next-intl/plugin';

const withNextIntl = createNextIntlPlugin('./i18n/request.ts');

const nextConfig: NextConfig = {
  // `standalone` matches the production Dockerfile (copies .next/standalone).
  output: 'standalone',
  reactStrictMode: true,
  poweredByHeader: false,
  // Keep tracing/compilation scoped to this app (another lockfile lives in $HOME).
  outputFileTracingRoot: process.cwd(),
  turbopack: {
    root: process.cwd(),
  },
  images: {
    formats: ['image/avif', 'image/webp'],
    // /api/files returns a small placeholder SVG when an image file is missing.
    // Allow next/image to serve it, sandboxed so an SVG can never run scripts.
    dangerouslyAllowSVG: true,
    contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;",
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**',
      },
    ],
  },
  experimental: {
    optimizePackageImports: ['lucide-react', 'date-fns'],
    serverActions: {
      bodySizeLimit: '10gb',
    },
  },
};

export default withNextIntl(nextConfig);
