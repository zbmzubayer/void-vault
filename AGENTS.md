# Void Vault — Agent Guide

Void Vault is a zero-knowledge password manager. Secrets are encrypted on the client before they reach the server; the API only stores ciphertext, IVs, auth tags, and vault metadata.

This repository is a [Turborepo](https://turbo.build/) monorepo managed with [pnpm](https://pnpm.io/) workspaces.

## Repository layout

```
.
├── apps/
│   ├── api/                 # NestJS backend
│   └── web/                 # Next.js frontend
├── packages/
│   ├── biome-config/        # Shared Biome configuration
│   └── typescript-config/   # Shared TypeScript configurations
├── docs/
│   └── auth-schema-review.md
├── package.json             # Root workspace manifest & scripts
├── pnpm-workspace.yaml
├── turbo.json
├── biome.json               # Root Biome config (extends packages/biome-config)
└── lint-staged.config.mjs
```

## Technology stack

### Runtime requirements

- Node.js `>= 24`
- pnpm `>= 11.5.1`
- PostgreSQL database for the API

### Apps

| App   | Framework                   | Key libraries                                                                                                                                                                                  |
| ----- | --------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `api` | NestJS 11                   | Prisma 7.9.1 (`@prisma/client`, Prisma PostgreSQL adapter via `@prisma/adapter-pg`), `argon2`, `jose`, `zod`, `@nestjs/throttler`, `@nestjs/swagger`, `helmet`, `compression`, `cookie-parser` |
| `web` | Next.js 16.3.1 (App Router) | React 19.2.8, Tailwind CSS v4, react-hook-form + zod, TanStack Query, WebCrypto client crypto, Vitest                                                                                          |

### Shared packages

- `@void-vault/biome-config` — shared Biome linting/formatting rules.
- `@void-vault/typescript-config` — shared `tsconfig` bases (`base.json`, `nextjs.json`, `react-library.json`).

### Tooling

- **TypeScript** — static type checking across the monorepo.
- **Biome** — linting and formatting (replaces ESLint + Prettier for code).
- **Prettier** — used only for Markdown files (`*.md`, `*.mdx`).
- **Husky + lint-staged** — pre-commit quality checks.
- **Turborepo** — task orchestration and caching.

## Getting started

Install dependencies:

```sh
pnpm install
```

Set up the API environment:

```sh
cp apps/api/.env.example apps/api/.env
# Edit apps/api/.env with your PostgreSQL URL and secrets.
```

Generate the Prisma client and run migrations:

```sh
pnpm api db:generate
pnpm api db:migrate
```

Start both apps in development mode:

```sh
pnpm dev
```

- Web frontend: `http://localhost:3000`
- API: `http://localhost:5000`
- API Swagger docs: `http://localhost:5000/docs`

Run apps individually:

```sh
pnpm api dev     # NestJS watch mode
pnpm web dev     # Next.js dev server
```

## Build, lint, and format commands

Run from the repository root unless noted.

| Command             | Description                                                                           |
| ------------------- | ------------------------------------------------------------------------------------- |
| `pnpm build`        | Build all apps and packages (`turbo run build`)                                       |
| `pnpm dev`          | Start all apps in dev/watch mode (`turbo run dev`)                                    |
| `pnpm lint`         | Lint all packages (`turbo run lint`)                                                  |
| `pnpm format`       | Format with Biome and Prettier                                                        |
| `pnpm check-types`  | Type-check all packages (`turbo run check-types`)                                     |
| `pnpm api <script>` | Run an `apps/api` script, e.g. `pnpm api build`, `pnpm api test`, `pnpm api test:e2e` |
| `pnpm web <script>` | Run an `apps/web` script, e.g. `pnpm web build`, `pnpm web lint`                      |

Per-app database scripts (in `apps/api`):

| Command                | Description                            |
| ---------------------- | -------------------------------------- |
| `pnpm api db:generate` | Generate the Prisma client             |
| `pnpm api db:migrate`  | Run Prisma migrations in dev mode      |
| `pnpm api db:push`     | Push schema changes without migrations |
| `pnpm api db:studio`   | Open Prisma Studio                     |

## Code organization

### API (`apps/api`)

Written in TypeScript as an ESM package (`"type": "module"`) with `NodeNext` module resolution. Source files are in `apps/api/src`.

```
apps/api/src/
├── main.ts                    # Bootstrap: create Nest app, set up middleware, Swagger, listen
├── app.ts                     # `setupNestApp()` — global prefix, versioning, CORS, helmet, pipes
├── app.module.ts              # Root module: ConfigModule, ThrottlerModule, PrismaModule
├── app.controller.ts          # Root controller (default `/api/v1` route)
├── app.service.ts
├── swagger.ts                 # Swagger/OpenAPI setup
├── config/
│   └── env.validation.ts      # Zod schema for environment variables
├── prisma/
│   ├── prisma.module.ts       # Global Prisma module
│   └── prisma.service.ts      # PrismaClient with pg adapter; omits `passwordHash` by default
├── generated/prisma/          # Generated Prisma client (do not edit)
├── modules/
│   └── auth/                  # Authentication module
│       ├── auth.controller.ts
│       ├── auth.service.ts
│       ├── auth-token.service.ts
│       ├── auth.module.ts
│       ├── auth.types.ts
│       ├── decorators/
│       │   └── current-user.decorator.ts
│       ├── dto/request/
│       │   ├── login-request.dto.ts
│       │   ├── register-request.dto.ts
│       │   ├── kdf-params-request.dto.ts
│       │   └── change-password-request.dto.ts
│       ├── dto/response/
│       │   ├── auth-session-response.dto.ts
│       │   └── key-material-response.dto.ts
│       └── guards/
│           └── auth.guard.ts     # Global guard: verifies JWE and checks session revocation in DB
└── types/
    └── express.d.ts           # Extends Express.Request with `auth`
```

The API follows NestJS conventions: controllers, services, modules, decorators, DTOs with `class-validator`, and guards.

### Web (`apps/web`)

Next.js 16 App Router project. Key directories in `apps/web/src`:

```
apps/web/src/
├── app/                       # Routes: landing page, (auth) group with login/register
├── components/
│   ├── ui/                    # Design-system primitives (button, input, field, alert, …)
│   ├── auth/                  # Login/register forms (react-hook-form + zod)
│   ├── generator/             # Password/passphrase generator (dialog + panel; client-side, WebCrypto)
│   └── landing/               # Marketing page sections
├── lib/
│   ├── crypto/                # Zero-knowledge client crypto (PBKDF2, HKDF, AES-GCM via WebCrypto)
│   ├── generator/             # Generator logic: CSPRNG helpers, password/passphrase, entropy, EFF wordlist
│   ├── api-client.ts          # fetch wrapper with 401 → refresh → retry
│   └── vault-key-store.ts     # In-memory custody of the unwrapped vault key
├── providers/                 # TanStack Query + vault-key React providers
├── services/                  # API-facing services; auth services run the key ceremony
├── types/client/              # Generated API types (`pnpm web openapi-ts`, needs API on :5000)
└── validations/               # zod schemas for forms
```

Tailwind CSS v4 is configured via `postcss.config.mjs` and the `@tailwindcss/postcss` plugin.

> **Important:** `apps/web/AGENTS.md` contains Next.js-specific agent rules generated by `next dev`. Read that file before modifying the web app, because Next.js 16 has breaking changes relative to older versions.

## Database schema

The Prisma schema is at `apps/api/prisma/schema.prisma`. Key models:

- `User` — accounts, Argon2id hash of the client-derived auth verifier (never the raw password), per-user KDF parameters (`kdfAlgorithm`, `kdfIterations`, `kdfSalt`) and the wrapped vault key (`wrappedVaultKey`, `wrapIv`, `wrapAuthTag`), soft-delete via `deletedAt`.
- `Session` — refresh-token rotation, device context (`userAgent`, `ipAddress`), revocation.
- `Authenticator` — 2FA credentials (TOTP / WebAuthn placeholders).
- `RecoveryCode` — account recovery codes.
- `AuditEvent` — append-only audit log with JSON payloads.
- `Folder` — encrypted folder names.
- `VaultItem` — encrypted vault entries (`encryptedTitle`, `encryptedData`, `iv`, `authTag`), with `isFavorite`/`isTrash` flags.

Prisma configuration is in `apps/api/prisma.config.ts`. The generated client is emitted to `apps/api/src/generated/prisma` and is ignored by Biome.

## Authentication and security model

- **Zero-knowledge architecture** — the master password never leaves the client. The browser derives a master key with PBKDF2-HMAC-SHA256 (WebCrypto, 600k iterations by default), then uses HKDF domain separation to produce an `authVerifier` (sent to the API) and a key-encryption key (KEK). A random 256-bit AES-GCM vault key is wrapped with the KEK; the server stores only the wrapped blob. See `docs/zero-knowledge-auth-plan.md` for the full design and `apps/web/src/lib/crypto/` for the implementation.
- **Password change** re-wraps the same vault key with a new KEK (`POST /auth/change-password`); no vault data is re-encrypted, and all sessions are revoked.
- **Pre-login KDF params** — `POST /auth/kdf-params` returns per-user KDF parameters; unknown emails get a deterministic fake salt derived with `AUTH_KDF_PARAMS_PEPPER` to prevent account enumeration. `GET /auth/keys` returns key material for the local unlock flow.
- **Server-side hashing** — the API hashes the auth verifier again with Argon2id (`memoryCost: 19456`, `timeCost: 2`, `parallelism: 1`, `hashLength: 32`) before storage; a DB leak yields no path to the master password or vault data.
- **Tokens** — JWE-encrypted JWTs via `jose` (`A256GCM`, direct encryption). Access tokens expire quickly (default 15 minutes); refresh tokens live longer (default 7 days).
- **Refresh-token rotation** — each refresh issues a new refresh token and updates `Session.currentRefreshJti` + `refreshTokenHash`.
- **Session revocation enforcement** — the global `AuthGuard` verifies the JWE and checks the session's `revokedAt`/`expiresAt` in the database on every authenticated request, so revocation takes effect immediately.
- **Cookie transport** — access and refresh tokens are set as `httpOnly` cookies (path `/api`; refresh cookie path also limited to `/api/auth/refresh` for new tokens). Cookies are secure in production and `SameSite=strict`.
- **Global rate limiting** — `@nestjs/throttler` configured via `THROTTLER_TTL` and `THROTTLER_LIMIT`. The guard is registered globally in `AppModule`.
- **HTTP hardening** — `helmet`, `compression`, CORS with configurable origins, `cookie-parser`, and a global `ValidationPipe` (whitelist + forbid non-whitelisted + transform).

### API environment variables

Required variables are validated by `apps/api/src/config/env.validation.ts`:

| Variable                    | Purpose                                                                      |
| --------------------------- | ---------------------------------------------------------------------------- |
| `NODE_ENV`                  | `development` \| `test` \| `production`                                      |
| `PORT`                      | API port (default `5000`)                                                    |
| `APP_NAME`                  | Application name                                                             |
| `CORS_ORIGIN`               | Comma-separated allowed frontend origins                                     |
| `DATABASE_URL`              | PostgreSQL connection string                                                 |
| `THROTTLER_TTL`             | Rate-limit window in ms (default `60000`)                                    |
| `THROTTLER_LIMIT`           | Max requests per window (default `100`)                                      |
| `AUTH_ACCESS_TOKEN_SECRET`  | Secret for access-token JWE (min 32 chars)                                   |
| `AUTH_REFRESH_TOKEN_SECRET` | Secret for refresh-token JWE (min 32 chars)                                  |
| `AUTH_TOKEN_ISSUER`         | JWT issuer                                                                   |
| `AUTH_TOKEN_AUDIENCE`       | Comma-separated JWT audiences                                                |
| `AUTH_ACCESS_TOKEN_TTL`     | Access-token lifetime, e.g. `15m`                                            |
| `AUTH_REFRESH_TOKEN_TTL`    | Refresh-token lifetime, e.g. `7d`                                            |
| `AUTH_ACCESS_COOKIE_NAME`   | Access cookie name (default `access`)                                        |
| `AUTH_REFRESH_COOKIE_NAME`  | Refresh cookie name (default `refresh`)                                      |
| `AUTH_KDF_PARAMS_PEPPER`    | Pepper for deterministic fake KDF salts on `/auth/kdf-params` (min 32 chars) |

See `apps/api/.env.example` for a complete template.

## Code style guidelines

- **Formatter/Linter:** Biome 2.5.8. Configuration is in `biome.json` at the root and `packages/biome-config/base.json`.
- **Indentation:** 2 spaces.
- **Line width:** 100 characters.
- **Quotes:** Double quotes for JavaScript/TypeScript.
- **Trailing commas:** ES5 style.
- **Imports:** Biome's `organizeImports` is enabled with custom groups. Run `pnpm format` to apply the import order automatically.
- **Tailwind classes:** Biome's `useSortedClasses` rule enforces sorted `className`/`classList` values. It recognizes `clsx`, `cva`, `tw`, `twMerge`, `cn`, `twJoin`, and `tv`.
- **Conditional/merged classes:** Always use the `cn()` helper from `apps/web/src/lib/cn.ts` (`twMerge(clsx(...))`) for conditional classes and for merging an optional `className` prop with a component's base classes — never template literals like `` `${className ?? ""}` ``.
- **Handler props last:** In JSX, place handler props (`onClick`, `onChange`, `onValueChange`, etc.) after all other props.

### Important API conventions

- The API package is ESM. All relative imports in `apps/api/src` must include the `.js` extension (e.g., `import { AppModule } from "./app.module.js"`), even for TypeScript files.
- `apps/api/tsconfig.json` uses `module: "nodenext"` and `moduleResolution: "nodenext"`.
- Prisma client is imported from `../generated/prisma/client.js` (or the absolute equivalent), not `@prisma/client`.

### Pre-commit hooks

Husky runs `lint-staged`, which executes:

```sh
biome check --write --unsafe --no-errors-on-unmatched
prettier --write
```

## Testing instructions

The API uses Jest with `ts-jest`. Unit tests (`apps/api/src/**/*.spec.ts`) run in CJS mode with ESM-only modules (generated Prisma client, `jose`) mocked; e2e tests (`apps/api/test/**/*.e2e-spec.ts`) run in Jest's native ESM mode (`NODE_OPTIONS=--experimental-vm-modules`, already in the script).

The web app uses Vitest for the security-critical client crypto (`apps/web/src/lib/crypto/crypto.test.ts`), with RFC 6070 PBKDF2 known-answer vectors and cross-checks against Node's reference implementations.

| Command               | Description                                                      |
| --------------------- | ---------------------------------------------------------------- |
| `pnpm api test`       | API unit tests                                                   |
| `pnpm api test:watch` | Watch mode                                                       |
| `pnpm api test:cov`   | Coverage report                                                  |
| `pnpm api test:e2e`   | End-to-end tests via Supertest (`apps/api/test/app.e2e-spec.ts`) |
| `pnpm web test`       | Web unit tests (Vitest)                                          |

## Deployment notes

- The API is built with `nest build` and started with `node dist/main`.
- The Next.js frontend is built with `next build` and started with `next start`.
- Root-level `pnpm build` runs both.
- Ensure `NODE_ENV=production`, set strong `AUTH_*_TOKEN_SECRET` values, configure `CORS_ORIGIN` explicitly, and use HTTPS in production so cookies are secure.

## Security considerations

- Treat `AUTH_ACCESS_TOKEN_SECRET` and `AUTH_REFRESH_TOKEN_SECRET` as high-entropy secrets; they are hashed with SHA-256 to derive the JWE keys. The same applies to `AUTH_KDF_PARAMS_PEPPER` — rotating it changes fake salts for unknown emails (harmless), but it must stay secret to preserve the enumeration defense.
- The server never receives the master password, only the client-derived `authVerifier`; it cannot decrypt user vault data. The client crypto lives in `apps/web/src/lib/crypto/` and must be reviewed carefully when changed — its tests include known-answer vectors for this reason.
- `docs/auth-schema-review.md` contains a recent security review of the auth module and schema with high/medium/low priority findings. Review it before changing authentication logic.
- Avoid logging or returning the password hash, refresh tokens, or decrypted vault data. `PrismaService` already omits `passwordHash` from default user queries.
- The refresh token is currently hashed with the same Argon2id options as passwords. This is a known cost trade-off documented in the auth review.

## Useful references

- `README.md` — high-level project overview and quickstart.
- `docs/zero-knowledge-auth-plan.md` — the implemented zero-knowledge auth design (key hierarchy, endpoints, threat model).
- `docs/auth-schema-review.md` — security review of auth and Prisma schema.
- `apps/web/AGENTS.md` — Next.js 16 agent rules (auto-generated; do not remove).
- `apps/api/.env.example` — API environment template.
