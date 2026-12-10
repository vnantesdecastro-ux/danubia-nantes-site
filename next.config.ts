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

const nextConfig: NextConfig = {
  typedRoutes: false,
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
