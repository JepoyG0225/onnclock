import type { NextConfig } from "next";

process.env.TZ = process.env.TZ || 'UTC'

const nextConfig: NextConfig = {
  compress: true,
  async redirects() {
    return [
      { source: '/global-payroll', destination: '/payroll', permanent: true },
      { source: '/global/payroll', destination: '/payroll', permanent: false },
    ];
  },
  basePath: process.env.NEXT_PUBLIC_GLOBAL_BASE_PATH === '/global' ? '/global' : '',
  turbopack: {
    root: process.cwd(),
  },
  experimental: {
    optimizePackageImports: ['lucide-react', 'date-fns', '@react-pdf/renderer'],
  },
  images: {
    formats: ['image/avif', 'image/webp'],
    minimumCacheTTL: 60,
  },
  // Force /sw.js (and the web manifest) to never be browser-cached.
  // Without this, an old SW file can linger in the browser's HTTP
  // cache for up to 24h and update checks (registration.update()) just
  // return the stale copy — users keep seeing the old build.
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
        ],
      },
      {
        source: '/downloads/onclock-office-kiosk-1.0.0.apk',
        headers: [
          { key: 'Content-Type', value: 'application/vnd.android.package-archive' },
          { key: 'Content-Disposition', value: 'attachment; filename="onclock-office-kiosk-1.0.0.apk"' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
        ],
      },
      {
        source: '/office-kiosk',
        headers: [
          { key: 'Content-Security-Policy', value: "frame-ancestors 'none'" },
          { key: 'Referrer-Policy', value: 'no-referrer' },
        ],
      },
      {
        source: '/sw.js',
        headers: [
          { key: 'Cache-Control', value: 'public, max-age=0, must-revalidate' },
          { key: 'Service-Worker-Allowed', value: '/' },
        ],
      },
      {
        source: '/manifest.webmanifest',
        headers: [
          { key: 'Cache-Control', value: 'public, max-age=0, must-revalidate' },
        ],
      },
    ]
  },
};

export default nextConfig;
