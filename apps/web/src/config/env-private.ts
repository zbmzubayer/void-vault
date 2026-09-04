import { z } from "zod";

const envSchema = z.object({
  // Parent domain of the auth cookies when the API and web app are sibling
  // subdomains (must match AUTH_COOKIE_DOMAIN on the API). Undefined in
  // same-origin setups, where the cookies are host-only.
  AUTH_COOKIE_DOMAIN: z
    .string()
    .regex(
      /^[a-z0-9-]+(\.[a-z0-9-]+)+$/i,
      "AUTH_COOKIE_DOMAIN must be a bare domain, e.g. zubayer.dev"
    )
    .optional(),
});

export type EnvPrivate = z.infer<typeof envSchema>;

// Server-only env vars (no NEXT_PUBLIC_ prefix). Safe to read anywhere that
// runs on the server — route handlers, server components, the proxy — never
// in client components.
export const ENV_PRIVATE = envSchema.parse({
  AUTH_COOKIE_DOMAIN: process.env.AUTH_COOKIE_DOMAIN,
});
