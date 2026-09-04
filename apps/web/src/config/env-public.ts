import { z } from "zod";

const envSchema = z.object({
  NEXT_PUBLIC_APP_NAME: z.string().min(2).max(100).default("Void Vault"),
  NEXT_PUBLIC_API_BASE_URL: z.url().default("http://localhost:5000"),
  // Idle minutes before the vault auto-locks; 0 disables auto-lock. Invalid
  // values fall back to 10 (fail-safe direction).
  NEXT_PUBLIC_VAULT_LOCK_TIMEOUT_MINUTES: z.coerce
    .number()
    .int()
    .min(0)
    .max(240)
    .default(10)
    .catch(10),
});

export type EnvPublic = z.infer<typeof envSchema>;

export const ENV_PUBLIC = envSchema.parse({
  NEXT_PUBLIC_APP_NAME: process.env.NEXT_PUBLIC_APP_NAME,
  NEXT_PUBLIC_API_BASE_URL: process.env.NEXT_PUBLIC_API_BASE_URL,
  NEXT_PUBLIC_VAULT_LOCK_TIMEOUT_MINUTES: process.env.NEXT_PUBLIC_VAULT_LOCK_TIMEOUT_MINUTES,
});
