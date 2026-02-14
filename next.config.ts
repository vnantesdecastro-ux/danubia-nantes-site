import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Configuração para pacotes externos (Next.js 16+)
  serverExternalPackages: ['sqlite3'],
  // Configuração para Turbopack
  turbopack: {
    resolveExtensions: ['.tsx', '.ts', '.jsx', '.js', '.mjs', '.json'],
  },
};

export default nextConfig;
