import { createEnv } from "@t3-oss/env-core";
import { z } from "zod";

const testFallbackEnv = {
  VITE_SUPABASE_URL:
    import.meta.env.VITE_SUPABASE_URL ??
    process.env.VITE_SUPABASE_URL ??
    "http://localhost:54321",
  VITE_SUPABASE_PUBLISHABLE_KEY: "test-publishable-key",
  VITE_LANDING_URL:
    import.meta.env.VITE_LANDING_URL ?? process.env.VITE_LANDING_URL ?? "",
  VITE_API_BASE_URL:
    import.meta.env.VITE_API_BASE_URL ?? process.env.VITE_API_BASE_URL ?? "",
  VITE_BFF_BASE_URL:
    import.meta.env.VITE_BFF_BASE_URL ?? process.env.VITE_BFF_BASE_URL ?? "",
  // KAI-126: ClickStack (OpenTelemetry) browser tracing. Unset -> disabled.
  VITE_OTEL_EXPORTER_OTLP_ENDPOINT:
    import.meta.env.VITE_OTEL_EXPORTER_OTLP_ENDPOINT ??
    process.env.VITE_OTEL_EXPORTER_OTLP_ENDPOINT,
  VITE_OTEL_SERVICE_NAME:
    import.meta.env.VITE_OTEL_SERVICE_NAME ??
    process.env.VITE_OTEL_SERVICE_NAME ??
    "kairo-dashboard",
  // KAI-189: ClickStack's Ingestion API key. Without it every OTLP export
  // 401s (silently — the SDK swallows exporter errors by default).
  VITE_HYPERDX_INGESTION_API_KEY:
    import.meta.env.VITE_HYPERDX_INGESTION_API_KEY ??
    process.env.VITE_HYPERDX_INGESTION_API_KEY,
};

export const env = createEnv({
  clientPrefix: "VITE_",
  client: {
    VITE_SUPABASE_URL: z.string().url(),
    VITE_SUPABASE_PUBLISHABLE_KEY: z.string().min(1),
    VITE_LANDING_URL: z.string().default(""),
    // Origins serving /api/* and /bff/*. Empty = same origin as the app (web build).
    VITE_API_BASE_URL: z.string().default(""),
    VITE_BFF_BASE_URL: z.string().default(""),
    VITE_OTEL_EXPORTER_OTLP_ENDPOINT: z.string().url().optional(),
    VITE_OTEL_SERVICE_NAME: z.string().min(1).default("kairo-dashboard"),
    VITE_HYPERDX_INGESTION_API_KEY: z.string().min(1).optional(),
  },
  runtimeEnv: {
    ...testFallbackEnv,
    ...import.meta.env,
    // The older name is still read where an environment has not been renamed.
    VITE_SUPABASE_PUBLISHABLE_KEY:
      import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
      import.meta.env.VITE_SUPABASE_ANON_KEY ||
      testFallbackEnv.VITE_SUPABASE_PUBLISHABLE_KEY,
  },
});
