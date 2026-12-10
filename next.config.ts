import { createRequire } from "module";
import type { NextConfig } from "next";

const nodeRequire = createRequire(import.meta.url);

function hasSqliteAdapter() {
  try {
    nodeRequire.resolve("@prisma/adapter-better-sqlite3");
    return true;
  } catch {
    return false;
  }
}

const useEmptySqliteAdapter = Boolean(process.env.VERCEL) || !hasSqliteAdapter();

const isVercel = Boolean(process.env.VERCEL)

const contentSecurityPolicy = [
  "default-src 'self'",
  "base-uri 'self'",
  "object-src 'none'",
  "frame-ancestors 'none'",
  "form-action 'self' https://www.mercadopago.com https://www.mercadopago.com.br https://*.mercadopago.com",
  "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://sdk.mercadopago.com https://www.mercadopago.com https://*.mercadopago.com https://accounts.google.com https://apis.google.com",
  "style-src 'self' 'unsafe-inline'",
  "font-src 'self' data:",
  "img-src 'self' data: blob: https://*.blob.vercel-storage.com https://*.public.blob.vercel-storage.com https://lh3.googleusercontent.com https://*.mlstatic.com https://www.mercadopago.com https://danubiapersonalizados.com.br https://www.danubiapersonalizados.com.br",
  "connect-src 'self' https://api.mercadopago.com https://www.mercadopago.com https://*.mercadopago.com https://viacep.com.br https://accounts.google.com https://oauth2.googleapis.com https://www.googleapis.com https://*.blob.vercel-storage.com",
  "frame-src 'self' https://www.mercadopago.com https://www.mercadopago.com.br https://*.mercadopago.com https://accounts.google.com",
  "worker-src 'self' blob:",
  ...(isVercel ? ["upgrade-insecure-requests"] : []),
].join('; ')

const securityHeaders = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), payment=(self)' },
  { key: 'X-DNS-Prefetch-Control', value: 'on' },
  { key: 'Content-Security-Policy', value: contentSecurityPolicy },
  ...(isVercel
    ? [{ key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains; preload' }]
    : []),
]

const nextConfig: NextConfig = {
  poweredByHeader: false,
  typedRoutes: false,
  async headers() {
    return [{ source: '/:path*', headers: securityHeaders }]
  },
  env: {
    NEXT_PUBLIC_GOOGLE_CLIENT_ID:
      process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || process.env.GOOGLE_CLIENT_ID || "",
  },
  serverExternalPackages: [
    '@prisma/adapter-pg',
    '@prisma/client',
    'pg',
    ...(useEmptySqliteAdapter ? [] : ['@prisma/adapter-better-sqlite3', 'better-sqlite3']),
  ],
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**.blob.vercel-storage.com',
      },
      {
        protocol: 'https',
        hostname: '**.public.blob.vercel-storage.com',
      },
      {
        protocol: 'https',
        hostname: 'lh3.googleusercontent.com',
      },
      {
        protocol: 'https',
        hostname: 'danubiapersonalizados.com.br',
      },
      {
        protocol: 'https',
        hostname: 'www.danubiapersonalizados.com.br',
      },
    ],
  },
  turbopack: {
    resolveExtensions: ['.tsx', '.ts', '.jsx', '.js', '.mjs', '.json'],
    ...(useEmptySqliteAdapter
      ? {
          resolveAlias: {
            '@prisma/adapter-better-sqlite3': './lib/empty-sqlite-adapter.ts',
          },
        }
      : {}),
  },
};

export default nextConfig;
