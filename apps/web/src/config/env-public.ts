import { z } from "zod";

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  APP_NAME: z.string().min(2).max(100).default("Lofi Hub"),
  NEXT_PUBLIC_API_BASE_URL: z.url().default("http://localhost:5000"),
});

export type EnvPublic = z.infer<typeof envSchema>;

export const ENV_PUBLIC = envSchema.parse({
  NODE_ENV: process.env.NODE_ENV,
  APP_NAME: process.env.NEXT_PUBLIC_APP_NAME,
  NEXT_PUBLIC_API_BASE_URL: process.env.NEXT_PUBLIC_API_BASE_URL,
});
