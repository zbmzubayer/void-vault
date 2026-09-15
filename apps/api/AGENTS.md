# Void Vault API — Agent Guide

Zero-knowledge password manager backend. The API stores only ciphertext, IVs, auth tags, and
vault metadata — item payloads and folder names are encrypted on the client before they arrive.
See the repository root `AGENTS.md` for monorepo-wide conventions (Biome, pnpm, Turborepo).

## Hard requirements

- **ESM package.** `"type": "module"` with `module`/`moduleResolution: "nodenext"`. Every
  relative import in `src` must include the `.js` extension, including TypeScript sources:
  `import { AuthService } from "./auth.service.js"`.
- **Prisma client import.** Always from the generated client, never `@prisma/client`:
  `import { PrismaClient } from "../generated/prisma/client.js"` (paths vary by depth;
  enums come from `../generated/prisma/enums.js`).

## Directory layout

```
apps/api/
├── prisma/
│   └── schema.prisma            # User, Session, VaultItem, Folder, AuditEvent, …
├── prisma.config.ts             # Prisma 7 config (pg adapter, output to src/generated/prisma)
├── src/
│   ├── main.ts                  # Bootstrap: Nest app, middleware, Swagger, listen
│   ├── app.ts                   # setupNestApp(): prefix /api/v1, versioning, CORS, helmet, pipes
│   ├── app.module.ts            # ConfigModule, ThrottlerModule, PrismaModule, feature modules
│   ├── swagger.ts               # OpenAPI setup (served at /docs)
│   ├── config/
│   │   └── env.validation.ts    # Zod env schema; process fails fast on invalid config
│   ├── infra/
│   │   ├── redis/               # Global RedisModule: shared client + RedisService (ping/health)
│   │   └── queue/               # Global QueueModule: BullModule root on the node-redis adapter
│   ├── prisma/
│   │   ├── prisma.module.ts     # Global Prisma module
│   │   └── prisma.service.ts    # PrismaClient on the pg adapter; omits passwordHash by default
│   ├── generated/prisma/        # GENERATED — never edit (ignored by Biome)
│   ├── common/
│   │   └── decorators/
│   │       └── request-client-info.decorator.ts  # Injects parsed IP + user-agent (ua-parser-js)
│   ├── types/
│   │   ├── express.d.ts         # Express.Request extension (auth payload)
│   │   └── request-client-info.types.ts
│   └── modules/
│       ├── auth/                # register, login, refresh rotation, kdf-params, change-password
│       │   ├── auth.controller.ts / auth.service.ts / auth-token.service.ts
│       │   ├── auth.module.ts / auth.types.ts
│       │   ├── decorators/current-user.decorator.ts
│       │   ├── dto/request/ …   # class-validator DTOs, Swagger-decorated
│       │   ├── dto/response/ …
│       │   └── guards/auth.guard.ts   # GLOBAL guard: JWE verify + session revocation check
│       └── vault/               # Ciphertext-only item & folder storage
│           ├── vault.module.ts
│           ├── controllers/     # vault-item.controller.ts, folder.controller.ts
│           ├── services/        # vault-item.service.ts, folder.service.ts
│           └── dto/
│               ├── request/     # create/update vault item & folder DTOs
│               └── response/
└── test/
    └── app.e2e-spec.ts          # Supertest e2e (Jest native ESM)
```

## Commands

Run from the repo root (`pnpm api <script>`), except where noted.

| Command                | Description                        |
| ---------------------- | ---------------------------------- |
| `pnpm api dev`         | Watch mode                         |
| `pnpm api build`       | `nest build` → `dist/`             |
| `pnpm api start`       | `node dist/main`                   |
| `pnpm api lint`        | `biome check`                      |
| `pnpm api format`      | `biome format --write`             |
| `pnpm api test`        | Unit tests (CJS ts-jest)           |
| `pnpm api test:e2e`    | E2E (native ESM; needs a database) |
| `pnpm api db:generate` | Generate Prisma client             |
| `pnpm api db:migrate`  | Dev migrations                     |
| `pnpm api db:push`     | Push schema without migrations     |
| `pnpm api db:studio`   | Prisma Studio                      |

## Conventions

- **NestJS structure.** Controllers delegate to services; services own Prisma access.
  Feature modules live under `src/modules/<name>/` and are registered in `AppModule`.
- **DTOs.** `class-validator` decorators plus `@nestjs/swagger` decorators
  (`@ApiProperty`, `@ApiOperation`, `@ApiOkResponse`, …). Response DTOs live in `dto/response/`,
  request DTOs in `dto/request/`. The global `ValidationPipe` whitelists and forbids
  non-whitelisted fields — add decorators for every accepted field.
- **Route prefix & versioning.** All routes are under `/api/v1` (set in `app.ts`).
- **Current user.** Read via `@CurrentUser("id") userId: string` from
  `modules/auth/decorators/current-user.decorator.js` — never read the raw request user.
- **Client info.** Mutating endpoints take `@RequestClientInfo() clientInfo: IRequestClientInfo`
  (parsed IP + user agent) and pass it to the service for audit events.
- **Auth.** The `AuthGuard` is registered globally; anything outside the auth controller's
  public routes requires a valid, non-revoked session. Cookie transport (httpOnly, path `/api`).
- **Rate limiting.** `@nestjs/throttler` guard is global (`THROTTLER_TTL` / `THROTTLER_LIMIT`).
- **Zero-knowledge boundary.** Never add fields that accept plaintext secrets. Vault item
  payloads are opaque `encryptedData` + `iv` + `authTag` strings; folder names are
  `encryptedName`. If a feature needs item content, it belongs in the web client
  (`apps/web/src/lib/crypto/`), not here.

## Testing specifics

- Unit tests (`src/**/*.spec.ts`): ts-jest compiles to CJS. ESM-only modules — the generated
  Prisma client and `jose` — must be mocked (`jest.mock`). Imports keep `.js` extensions;
  `moduleNameMapper` strips them for Jest.
- E2E (`test/*.e2e-spec.ts`): Jest native ESM (`NODE_OPTIONS=--experimental-vm-modules`,
  already in the `test:e2e` script). Use `@nestjs/testing` + Supertest.
- The `argon2` native binding works in both modes; no mocking needed.

## Security considerations

- `AUTH_ACCESS_TOKEN_SECRET`, `AUTH_REFRESH_TOKEN_SECRET`, and `AUTH_KDF_PARAMS_PEPPER` are
  high-entropy secrets (min 32 chars, enforced by the env schema). Rotating the pepper only
  changes fake salts for unknown emails, but it must stay secret to preserve the
  enumeration defense.
- `PrismaService` omits `passwordHash` from default user queries — keep it that way, and
  never log or return it, refresh tokens, or anything that could decrypt vault data.
- The API hashes the client-derived auth verifier with Argon2id
  (`memoryCost: 19456, timeCost: 2, parallelism: 1, hashLength: 32`) before storage; refresh
  tokens use the same options (known cost trade-off documented in the root `AGENTS.md`).
- Treat `AuditEvent` as append-only. Mutating vault endpoints record client info for audit.

## Environment

See `apps/api/.env.example` and the env table in `apps/api/README.md`. The zod schema in
`src/config/env.validation.ts` is the source of truth for names, defaults, and formats
(e.g. TTLs are duration strings like `15m`, not day counts).
