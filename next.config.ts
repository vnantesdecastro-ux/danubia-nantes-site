import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Turbopack configuration
  experimental: {
    serverComponentsExternalPackages: ['sqlite3'],
  },
  // Configuração para Turbopack
  turbopack: {
    resolveExtensions: ['.tsx', '.ts', '.jsx', '.js', '.mjs', '.json'],
  },
};

export default nextConfig;
