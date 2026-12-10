import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  output: 'standalone',
  serverExternalPackages: ['sharp', 'better-sqlite3', '@libsql/client'],
  outputFileTracingIncludes: {
    '/api/og/[slug]': ['./src/assets/fonts/**/*'],
    '/api/og/home': ['./src/assets/fonts/**/*'],
  },
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
