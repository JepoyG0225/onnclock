import type { NextConfig } from "next";

process.env.TZ = process.env.TZ || 'Asia/Manila'

const nextConfig: NextConfig = {
  compress: true,
  async rewrites() {
    // /global itself remains the public marketing page; application routes live
    // in an isolated Vercel project with its own database role and auth cookies.
    return { beforeFiles: [{ source: '/global/:path+', destination: 'https://onclock-global.vercel.app/global/:path+' }], afterFiles: [], fallback: [] }
  },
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
