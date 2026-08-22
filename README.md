# Void Vault

A zero-knowledge password manager built with modern web standards. Your secrets are encrypted on the client before they ever reach the server — we can't decrypt them, because we never hold your keys.

## Architecture

Void Vault follows a **zero-knowledge** security model:

- **Client-side encryption** — vault items are encrypted with keys derived from the user's master password on the client.
- **Server stores ciphertext only** — the API never receives plaintext passwords or private keys.
- **No key recovery backdoor** — since keys stay on the client, the server cannot reset or recover a vault if the master password is lost.
- **Rate-limited API** — authentication and sensitive endpoints are throttled to mitigate brute-force attacks.

## Tech Stack

This repository is a [Turborepo](https://turbo.build/) monorepo managed with [pnpm](https://pnpm.io/).

### Apps

| App   | Path                     | Description                                                   |
| ----- | ------------------------ | ------------------------------------------------------------- |
| `web` | [`apps/web`](./apps/web) | Next.js frontend — the user-facing vault interface.           |
| `api` | [`apps/api`](./apps/api) | NestJS backend — authentication, storage, and vault metadata. |

### Shared Packages

| Package                         | Path                                                         | Description                                        |
| ------------------------------- | ------------------------------------------------------------ | -------------------------------------------------- |
| `@void-vault/biome-config`      | [`packages/biome-config`](./packages/biome-config)           | Shared Biome linting and formatting configuration. |
| `@void-vault/typescript-config` | [`packages/typescript-config`](./packages/typescript-config) | Shared TypeScript configurations.                  |

### Tooling

- [TypeScript](https://www.typescriptlang.org/) — static type checking across the monorepo.
- [Biome](https://biomejs.dev/) — fast linting and formatting.
- [Husky](https://typicode.github.io/husky/) + [lint-staged](https://github.com/lint-staged/lint-staged) — pre-commit quality checks.
- [Turborepo](https://turbo.build/) — task orchestration and caching.

## Getting Started

### Requirements

- [Node.js](https://nodejs.org/) `>= 24`
- [pnpm](https://pnpm.io/) `>= 11.5.1`
- A PostgreSQL database for the API.

### Install Dependencies

```sh
pnpm install
```

### Environment Variables

Copy the API example environment file and fill in your values:

```sh
cp apps/api/.env.example apps/api/.env
```

Required API variables:

| Variable          | Description                                                |
| ----------------- | ---------------------------------------------------------- |
| `DATABASE_URL`    | PostgreSQL connection string.                              |
| `CORS_ORIGIN`     | Comma-separated list of allowed frontend origins.          |
| `THROTTLER_TTL`   | Rate-limiting window in milliseconds. Defaults to `60000`. |
| `THROTTLER_LIMIT` | Maximum requests per window. Defaults to `100`.            |

### Database Setup

Generate the Prisma client and run migrations:

```sh
pnpm --filter api exec prisma generate
pnpm --filter api exec prisma migrate dev
```

### Development

Run both apps in watch mode:

```sh
pnpm dev
```

Or run them individually:

```sh
pnpm api dev    # NestJS API on http://localhost:5000
pnpm web dev    # Next.js app on http://localhost:3000
```

## Build

Build all apps and packages:

```sh
pnpm build
```

Build a specific app:

```sh
pnpm --filter api build
pnpm --filter web build
```

## Lint & Format

Check all packages:

```sh
pnpm lint
```

Format all files:

```sh
pnpm format
```

## Testing

Run API tests:

```sh
pnpm api test
```

Run end-to-end API tests:

```sh
pnpm api test:e2e
```

## Security Model

1. **Key derivation** — the master password is stretched with a slow key-derivation function on the client.
2. **Encryption** — vault items are encrypted with symmetric encryption before being sent to the API.
3. **Storage** — the API persists only encrypted blobs and metadata that cannot reveal plaintext.
4. **Transport** — all communication uses HTTPS in production and CORS is restricted to known origins.
5. **Rate limiting** — global request throttling reduces brute-force and enumeration risks.

## License

UNLICENSED — this project is private and not open for redistribution.
