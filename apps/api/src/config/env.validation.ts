import { z } from "zod";

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce
    .number({ message: "PORT must be a number" })
    .int("PORT must be an integer")
    .positive("PORT must be a positive integer")
    .default(5000),
  APP_NAME: z.string().default("Void Vault"),
  CORS_ORIGIN: z.string({
    message:
      "CORS_ORIGIN must be a valid URL with comma-separated values (e.g., http://localhost:3000,http://localhost:3001)",
  }),
  DATABASE_URL: z.url("DATABASE_URL must be a valid connection string"),
  // Throttler
  THROTTLER_TTL: z.coerce
    .number({ message: "THROTTLER_TTL must be a number in milliseconds" })
    .int("THROTTLER_TTL must be an integer")
    .positive("THROTTLER_TTL must be a positive integer")
    .default(60_000),
  THROTTLER_LIMIT: z.coerce
    .number({ message: "THROTTLER_LIMIT must be a number" })
    .int("THROTTLER_LIMIT must be an integer")
    .positive("THROTTLER_LIMIT must be a positive integer")
    .default(100),
  // Redis (node-redis client; the `rediss://` scheme enables TLS)
  REDIS_URL: z
    .string()
    .regex(
      /^rediss?:\/\//,
      'REDIS_URL must be a Redis connection string (e.g., "redis://localhost:6379")'
    )
    .default("redis://localhost:6379"),
  // Namespace for all BullMQ keys (BullMQ `prefix`); per-environment values
  // keep stages from sharing a keyspace on shared Redis instances.
  REDIS_KEY_PREFIX: z.string().min(1).default("void-vault"),
  // Auth
  AUTH_ACCESS_TOKEN_SECRET: z.string().min(32),
  AUTH_REFRESH_TOKEN_SECRET: z.string().min(32),
  // Pepper for deterministic fake KDF salts on the pre-login endpoint (email-enumeration defense)
  AUTH_KDF_PARAMS_PEPPER: z.string().min(32),
  AUTH_ACCESS_TOKEN_TTL: z
    .string()
    .regex(
      /^\d+\s*(s|m|h|d|w|y)$/i,
      'TTL must be a valid duration string (e.g., "15m", "1h", "7d")'
    )
    .default("15m"),
  AUTH_REFRESH_TOKEN_TTL: z
    .string()
    .regex(
      /^\d+\s*(s|m|h|d|w|y)$/i,
      'TTL must be a valid duration string (e.g., "15m", "1h", "7d")'
    )
    .default("7d"),
  AUTH_ACCESS_COOKIE_NAME: z.string().default("access"),
  AUTH_REFRESH_COOKIE_NAME: z.string().default("refresh"),
  // Optional parent domain for auth cookies (e.g., "zubayer.dev") so both the
  // API and the web app (sibling subdomains) receive them. Leave unset for
  // host-only cookies on same-origin setups.
  AUTH_COOKIE_DOMAIN: z.string().optional(),
  AUTH_TOKEN_ISSUER: z.string().default("http://localhost:5000"),
  AUTH_TOKEN_AUDIENCE: z.string().default("http://localhost:3000"),
});

export type AppEnv = z.infer<typeof envSchema>;

export function validateEnv(config: Record<string, unknown>): AppEnv {
  return envSchema.parse(config);
}
