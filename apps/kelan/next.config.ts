import type { NextConfig } from "next";
import path from "path";

// Next.js reads .env.local from its own project root (apps/kelan/).
// In the monorepo we keep a single root .env.local, so we load it
// explicitly here before webpack compiles.
try {
  process.loadEnvFile(path.resolve(__dirname, "../../.env.local"));
} catch {
  // Root .env.local may not exist in CI; Next.js will fall back to its own env files.
}

const nextConfig: NextConfig = {
  // next dev writes managed agent instructions to AGENTS.md by default; the
  // root AGENTS.md is the repository's only agent instruction file.
  agentRules: false,
  experimental: {
    agentUpgrade: false,
  },
  trailingSlash: true,
  // The UI packages ship TypeScript source.
  transpilePackages: ["@kairo/ui", "@kairo/tokens"],
  // Token values as CSS variables, so the Kelan theme reaches the components.
  turbopack: {
    resolveAlias: { "@kairo/tokens": "@kairo/tokens/themed" },
  },
};

export default nextConfig;
