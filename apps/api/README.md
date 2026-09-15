# Void Vault API

Backend for [Void Vault](../..) — a zero-knowledge password manager. The API stores only
ciphertext: vault item titles, payloads, and folder names are encrypted on the client (WebCrypto,
AES-GCM) before they reach the server. The server never sees master passwords, vault keys, or
plaintext item data.

Built with NestJS 11, Prisma 7 (PostgreSQL adapter), and `jose` (JWE tokens).

## Getting started

Prerequisites: Node.js ≥ 24, pnpm ≥ 11.5.1, a PostgreSQL database.

```sh
# From the repo root
pnpm install

# Configure environment
cp apps/api/.env.example apps/api/.env
# Edit apps/api/.env — set DATABASE_URL and the AUTH_* secrets.

# Generate the Prisma client and run migrations
pnpm api db:generate
pnpm api db:migrate

# Start the API in watch mode (also available via `pnpm dev` from the root,
# which starts the API and the web app together)
pnpm api dev
```

- API: `http://localhost:5000`
- Swagger docs: `http://localhost:5000/docs`

## Scripts

| Command                | Description                                   |
| ---------------------- | --------------------------------------------- |
| `pnpm api dev`         | NestJS watch mode                             |
| `pnpm api build`       | Build to `dist/` (`nest build`)               |
| `pnpm api start`       | Run the compiled app (`node dist/main`)       |
| `pnpm api lint`        | Biome check                                   |
| `pnpm api format`      | Biome format                                  |
| `pnpm api test`        | Unit tests (Jest, CJS ts-jest)                |
| `pnpm api test:e2e`    | End-to-end tests (Jest native ESM, Supertest) |
| `pnpm api test:cov`    | Unit tests with coverage                      |
| `pnpm api db:generate` | Generate the Prisma client                    |
| `pnpm api db:migrate`  | Run migrations in dev mode                    |
| `pnpm api db:push`     | Push schema changes without migrations        |
| `pnpm api db:studio`   | Open Prisma Studio                            |

## API overview

All routes are prefixed with `/api/v1`. Authentication uses `httpOnly` cookie transport
(access + refresh JWE tokens); the global `AuthGuard` verifies the token and checks session
revocation in the database on every request.

### Auth (`/api/v1/auth`)

| Method | Route                   | Purpose                                                                      |
| ------ | ----------------------- | ---------------------------------------------------------------------------- |
| POST   | `/auth/register`        | Create an account (stores Argon2id hash of the client-derived auth verifier) |
| POST   | `/auth/login`           | Verify the auth verifier, open a session, set cookies                        |
| POST   | `/auth/refresh`         | Rotate the refresh token, issue a new access token                           |
| POST   | `/auth/logout`          | Revoke the current session                                                   |
| POST   | `/auth/kdf-params`      | Per-user KDF parameters (fake salt for unknown emails)                       |
| GET    | `/auth/keys`            | Wrapped vault key material for the local unlock flow                         |
| POST   | `/auth/change-password` | Re-wrap the vault key with a new KEK; revokes all sessions                   |
| GET    | `/auth/me`              | Current user profile                                                         |

### Vault (`/api/v1/vault`)

The server stores only ciphertext and metadata. Item payloads are opaque
`encryptedData` + `iv` + `authTag` blobs produced by the client.

| Method | Route                     | Purpose                                            |
| ------ | ------------------------- | -------------------------------------------------- |
| POST   | `/vault/items`            | Create an item (encrypted title + payload)         |
| GET    | `/vault/items`            | List active items                                  |
| GET    | `/vault/items/trash`      | List trashed items                                 |
| PATCH  | `/vault/items/:id`        | Update an item (including `isTrash`, `isFavorite`) |
| PATCH  | `/vault/items/:id/folder` | Assign an item to a folder                         |
| DELETE | `/vault/items/:id/soft`   | Move an item to trash                              |
| DELETE | `/vault/items/:id/purge`  | Permanently delete an item                         |
| POST   | `/vault/folders`          | Create a folder (encrypted name)                   |
| GET    | `/vault/folders`          | List folders                                       |
| PATCH  | `/vault/folders/:id`      | Update a folder                                    |
| DELETE | `/vault/folders/:id`      | Delete a folder                                    |

## Environment variables

Validated by `src/config/env.validation.ts` (zod) at boot — the process fails fast on
invalid configuration.

| Variable                    | Purpose                                                                                                                       |
| --------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| `NODE_ENV`                  | `development` \| `test` \| `production`                                                                                       |
| `PORT`                      | API port (default `5000`)                                                                                                     |
| `APP_NAME`                  | Application name                                                                                                              |
| `CORS_ORIGIN`               | Comma-separated allowed frontend origins                                                                                      |
| `DATABASE_URL`              | PostgreSQL connection string                                                                                                  |
| `REDIS_URL`                 | Redis connection string (default `redis://localhost:6379`; `rediss://` enables TLS)                                           |
| `REDIS_KEY_PREFIX`          | Namespace for all BullMQ keys (default `void-vault`; per environment, e.g. `void-vault:prod`)                                 |
| `THROTTLER_TTL`             | Rate-limit window in ms (default `60000`)                                                                                     |
| `THROTTLER_LIMIT`           | Max requests per window (default `100`)                                                                                       |
| `AUTH_ACCESS_TOKEN_SECRET`  | Secret for access-token JWE (min 32 chars)                                                                                    |
| `AUTH_REFRESH_TOKEN_SECRET` | Secret for refresh-token JWE (min 32 chars)                                                                                   |
| `AUTH_KDF_PARAMS_PEPPER`    | Pepper for deterministic fake KDF salts (min 32 chars)                                                                        |
| `AUTH_ACCESS_TOKEN_TTL`     | Access-token lifetime, e.g. `15m`                                                                                             |
| `AUTH_REFRESH_TOKEN_TTL`    | Refresh-token lifetime, e.g. `7d`                                                                                             |
| `AUTH_ACCESS_COOKIE_NAME`   | Access cookie name (default `access`)                                                                                         |
| `AUTH_REFRESH_COOKIE_NAME`  | Refresh cookie name (default `refresh`)                                                                                       |
| `AUTH_COOKIE_DOMAIN`        | Optional parent domain for auth cookies (e.g., `zubayer.dev` when API and web are sibling subdomains; set on the web app too) |
| `AUTH_TOKEN_ISSUER`         | JWT issuer                                                                                                                    |
| `AUTH_TOKEN_AUDIENCE`       | Comma-separated JWT audiences                                                                                                 |

## Testing

Unit tests (`src/**/*.spec.ts`) run through ts-jest in CJS mode; ESM-only dependencies
(the generated Prisma client, `jose`) are mocked. E2E tests (`test/app.e2e-spec.ts`) run in
Jest's native ESM mode (`NODE_OPTIONS=--experimental-vm-modules`).

```sh
pnpm api test       # unit
pnpm api test:e2e   # end-to-end (needs a database)
```

## Deployment

```sh
pnpm api build
NODE_ENV=production node dist/main
```

Set strong `AUTH_*_TOKEN_SECRET` and `AUTH_KDF_PARAMS_PEPPER` values, configure `CORS_ORIGIN`
explicitly, and terminate TLS in front of the app so secure cookies are enforced.
