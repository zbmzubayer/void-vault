import { createHmac } from "node:crypto";
import argon2 from "argon2";

import { ConflictException, UnauthorizedException } from "@nestjs/common";
import type { ConfigService } from "@nestjs/config";

import type { PrismaService } from "../../prisma/prisma.service.js";
import { AuthService } from "./auth.service.js";
import type { AuthTokenService } from "./auth-token.service.js";

// The generated Prisma client is ESM-only; the service just needs the enum.
jest.mock("../../generated/prisma/client.js", () => ({
  AuditActorType: { USER: "USER", SYSTEM: "SYSTEM", BACKGROUND_JOB: "BACKGROUND_JOB" },
}));

// PrismaService extends the ESM-only generated client; only used as a DI token here.
jest.mock("../../prisma/prisma.service.js", () => ({
  PrismaService: class PrismaService {},
}));

// AuthTokenService depends on the ESM-only jose package; only a DI token here.
jest.mock("./auth-token.service.js", () => ({
  AuthTokenService: class AuthTokenService {},
}));

const TEST_PEPPER = "test-pepper-test-pepper-test-pepper-32";
const clientInfo = { ip: "127.0.0.1", userAgent: "jest" };

function fakeSaltFor(email: string): string {
  return createHmac("sha256", TEST_PEPPER)
    .update(email)
    .digest()
    .subarray(0, 16)
    .toString("base64url");
}

function buildService(prismaOverrides: Record<string, unknown> = {}) {
  const prisma = {
    user: {
      findUnique: jest.fn(),
      findFirst: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
    },
    session: { updateMany: jest.fn() },
    auditEvent: { create: jest.fn() },
    $transaction: jest.fn(async (callback: (tx: unknown) => unknown) =>
      callback({
        user: { create: jest.fn().mockResolvedValue({ id: "user-1" }), update: jest.fn() },
        session: { updateMany: jest.fn() },
        auditEvent: { create: jest.fn() },
      })
    ),
    ...prismaOverrides,
  };

  const authTokenService = {} as unknown as AuthTokenService;

  const configService = {
    get: jest.fn((key: string) => (key === "AUTH_KDF_PARAMS_PEPPER" ? TEST_PEPPER : undefined)),
  } as unknown as ConfigService;

  const service = new AuthService(
    prisma as unknown as PrismaService,
    authTokenService,
    configService as never
  );

  return { service, prisma };
}

describe("AuthService.getKdfParams", () => {
  it("returns the stored KDF params for a known user", async () => {
    const { service, prisma } = buildService();
    prisma.user.findFirst.mockResolvedValue({
      kdfAlgorithm: "PBKDF2-SHA256",
      kdfIterations: 600000,
      kdfSalt: "real-salt",
    });

    const result = await service.getKdfParams({ email: "user@example.com" });

    expect(result).toEqual({
      kdfAlgorithm: "PBKDF2-SHA256",
      kdfIterations: 600000,
      kdfSalt: "real-salt",
    });
  });

  it("returns a deterministic fake salt for unknown emails (enumeration defense)", async () => {
    const { service, prisma } = buildService();
    prisma.user.findFirst.mockResolvedValue(null);

    const first = await service.getKdfParams({ email: "nobody@example.com" });
    const second = await service.getKdfParams({ email: "nobody@example.com" });
    const other = await service.getKdfParams({ email: "someone-else@example.com" });

    expect(first).toEqual(second);
    expect(first.kdfSalt).toBe(fakeSaltFor("nobody@example.com"));
    expect(first.kdfSalt).not.toBe(other.kdfSalt);
    expect(first.kdfAlgorithm).toBe("PBKDF2-SHA256");
    expect(first.kdfIterations).toBe(600000);
  });

  it("returns the fake salt for soft-deleted users too", async () => {
    const { service, prisma } = buildService();
    prisma.user.findFirst.mockResolvedValue(null); // deletedAt filter excludes them

    const result = await service.getKdfParams({ email: "gone@example.com" });

    expect(result.kdfSalt).toBe(fakeSaltFor("gone@example.com"));
    expect(prisma.user.findFirst).toHaveBeenCalledWith(
      expect.objectContaining({ where: { email: "gone@example.com", deletedAt: null } })
    );
  });
});

describe("AuthService.register", () => {
  const dto = {
    name: "John Doe",
    email: "user@example.com",
    authVerifier: "a".repeat(43),
    kdfAlgorithm: "PBKDF2-SHA256",
    kdfIterations: 600000,
    kdfSalt: "b".repeat(22),
    wrappedVaultKey: "c".repeat(43),
    wrapIv: "d".repeat(16),
    wrapAuthTag: "e".repeat(22),
  };

  it("rejects duplicate emails", async () => {
    const { service, prisma } = buildService();
    prisma.user.findUnique.mockResolvedValue({ id: "existing" });

    await expect(service.register(dto, clientInfo)).rejects.toThrow(ConflictException);
  });

  it("stores an Argon2id hash of the verifier, never the verifier itself", async () => {
    const { service, prisma } = buildService();
    prisma.user.findUnique.mockResolvedValue(null);

    let createdData: Record<string, unknown> | undefined;
    prisma.$transaction.mockImplementation(async (callback: (tx: unknown) => unknown) =>
      callback({
        user: {
          create: jest.fn(({ data }: { data: Record<string, unknown> }) => {
            createdData = data;
            return { id: "user-1", name: data.name, email: data.email, emailVerified: false };
          }),
        },
        auditEvent: { create: jest.fn() },
      })
    );

    await service.register(dto, clientInfo);

    expect(createdData?.passwordHash).toMatch(/^\$argon2id\$/);
    expect(createdData?.passwordHash).not.toContain(dto.authVerifier);
    expect(createdData?.kdfSalt).toBe(dto.kdfSalt);
    expect(createdData?.wrappedVaultKey).toBe(dto.wrappedVaultKey);
    expect(createdData).not.toHaveProperty("password");
    expect(createdData).not.toHaveProperty("authVerifier");
  });
});

describe("AuthService.changePassword", () => {
  const dto = {
    currentAuthVerifier: "current-verifier",
    newAuthVerifier: "new-verifier",
    kdfAlgorithm: "PBKDF2-SHA256",
    kdfIterations: 600000,
    kdfSalt: "f".repeat(22),
    wrappedVaultKey: "g".repeat(43),
    wrapIv: "h".repeat(16),
    wrapAuthTag: "i".repeat(22),
  };

  it("rejects when the current verifier does not match", async () => {
    const { service, prisma } = buildService();
    const passwordHash = await argon2.hash("different-verifier");
    prisma.user.findFirst.mockResolvedValue({ id: "user-1", passwordHash });

    await expect(service.changePassword("user-1", dto, clientInfo)).rejects.toThrow(
      UnauthorizedException
    );
    expect(prisma.$transaction).not.toHaveBeenCalled();
  });

  it("updates the hash and key material, and revokes all sessions", async () => {
    const { service, prisma } = buildService();
    const passwordHash = await argon2.hash(dto.currentAuthVerifier);
    prisma.user.findFirst.mockResolvedValue({ id: "user-1", passwordHash });

    const tx = {
      user: { update: jest.fn() },
      session: { updateMany: jest.fn() },
      auditEvent: { create: jest.fn() },
    };
    prisma.$transaction.mockImplementation(async (callback: (txArg: unknown) => unknown) =>
      callback(tx)
    );

    await service.changePassword("user-1", dto, clientInfo);

    const updateData = tx.user.update.mock.calls[0][0].data;
    expect(updateData.passwordHash).toMatch(/^\$argon2id\$/);
    await expect(argon2.verify(updateData.passwordHash, dto.newAuthVerifier)).resolves.toBe(true);
    expect(updateData.wrappedVaultKey).toBe(dto.wrappedVaultKey);
    expect(updateData.kdfSalt).toBe(dto.kdfSalt);

    expect(tx.session.updateMany).toHaveBeenCalledWith({
      where: { userId: "user-1", revokedAt: null },
      data: { revokedAt: expect.any(Date) },
    });
    expect(tx.auditEvent.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({ type: "auth.password_changed" }),
      })
    );
  });
});
