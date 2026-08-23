import { hkdfSync, pbkdf2Sync } from "node:crypto";
import { describe, expect, it } from "vitest";

import { generateVaultKey, unwrapVaultKey, wrapVaultKey } from "./aes-gcm";
import { fromBase64Url, toBase64Url } from "./encoding";
import { deriveAuthVerifier, deriveKek } from "./hkdf";
import { deriveMasterKey, generateKdfSalt } from "./kdf";
import {
  deriveAuthVerifierForLogin,
  derivePasswordChange,
  deriveRegistration,
  unlockVaultWithPassword,
} from "./vault-keys";

const encoder = new TextEncoder();

function toHex(bytes: ArrayBuffer | Uint8Array): string {
  return [...new Uint8Array(bytes instanceof ArrayBuffer ? bytes : bytes.buffer)]
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

describe("encoding", () => {
  it("round-trips arbitrary bytes through base64url", () => {
    const bytes = crypto.getRandomValues(new Uint8Array(64));
    expect(fromBase64Url(toBase64Url(bytes))).toEqual(bytes);
  });

  it("produces URL-safe output without padding", () => {
    const encoded = toBase64Url(new Uint8Array([251, 255, 190, 239]));
    expect(encoded).toBe("-_--7w");
    expect(encoded).not.toMatch(/[+/=]/);
  });
});

describe("deriveMasterKey (PBKDF2-HMAC-SHA256)", () => {
  // Known-answer vectors from RFC 6070 (reused for SHA-256, dkLen = 32)
  it.each([
    { iterations: 1, expected: "120fb6cffcf8b32c43e7225256c4f837a86548c92ccc35480805987cb70be17b" },
    { iterations: 2, expected: "ae4d0c95af6b46d32d0adff928f06dd02a303f8ef3c251dfd6e2d85a95474c43" },
    {
      iterations: 4096,
      expected: "c5e478d59288c841aa530db6845c4c8d962893a001ce4e11a4963873aa98134a",
    },
  ])("matches the known vector for $iterations iterations", async ({ iterations, expected }) => {
    const derived = await deriveMasterKey("password", {
      iterations,
      salt: encoder.encode("salt"),
    });

    expect(toHex(derived)).toBe(expected);
  });

  it("agrees with the Node.js reference implementation", async () => {
    const salt = generateKdfSalt();
    const derived = await deriveMasterKey("master-password", { iterations: 1000, salt });
    const reference = pbkdf2Sync("master-password", salt, 1000, 32, "sha256");

    expect(toHex(derived)).toBe(toHex(reference));
  });
});

describe("HKDF domain separation", () => {
  it("matches the Node.js reference HKDF for the auth verifier", async () => {
    const masterKey = new Uint8Array(32).fill(7).buffer as ArrayBuffer;
    const verifier = await deriveAuthVerifier(masterKey);

    const reference = Buffer.from(
      hkdfSync("sha256", Buffer.from(masterKey), Buffer.alloc(32), "void-vault/auth-verifier", 32)
    );

    expect(verifier).toBe(
      reference.toString("base64").replaceAll("+", "-").replaceAll("/", "_").replace(/=+$/, "")
    );
  });

  it("derives an auth verifier and KEK that are cryptographically independent", async () => {
    const masterKey = new Uint8Array(32).fill(3).buffer as ArrayBuffer;
    const verifier = await deriveAuthVerifier(masterKey);
    const kek = await deriveKek(masterKey);

    const verifierFromKekInfo = Buffer.from(
      hkdfSync("sha256", Buffer.from(masterKey), Buffer.alloc(32), "void-vault/key-encryption", 32)
    ).toString("base64url");

    expect(verifier).not.toBe(verifierFromKekInfo);
    expect(kek.algorithm).toMatchObject({ name: "AES-GCM", length: 256 });
    expect(kek.extractable).toBe(false);
  });
});

describe("vault key wrap/unwrap (AES-256-GCM)", () => {
  it("round-trips a vault key through wrap and unwrap", async () => {
    const masterKey = new Uint8Array(32).fill(11).buffer as ArrayBuffer;
    const kek = await deriveKek(masterKey);
    const vaultKey = await generateVaultKey();

    const wrapped = await wrapVaultKey(kek, vaultKey);
    const unwrapped = await unwrapVaultKey(kek, wrapped);

    const plaintext = encoder.encode("top secret");
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const sealed = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, vaultKey, plaintext);
    const opened = await crypto.subtle.decrypt({ name: "AES-GCM", iv }, unwrapped, sealed);

    expect(new Uint8Array(opened)).toEqual(plaintext);
  });

  it("returns the vault key as non-extractable", async () => {
    const kek = await deriveKek(new Uint8Array(32).fill(1).buffer as ArrayBuffer);
    const wrapped = await wrapVaultKey(kek, await generateVaultKey());
    const unwrapped = await unwrapVaultKey(kek, wrapped);

    expect(unwrapped.extractable).toBe(false);
  });

  it("rejects unwrap with a wrong KEK (AEAD tag failure)", async () => {
    const kek = await deriveKek(new Uint8Array(32).fill(1).buffer as ArrayBuffer);
    const wrongKek = await deriveKek(new Uint8Array(32).fill(2).buffer as ArrayBuffer);
    const wrapped = await wrapVaultKey(kek, await generateVaultKey());

    await expect(unwrapVaultKey(wrongKek, wrapped)).rejects.toThrow();
  });

  it("rejects unwrap when the auth tag is tampered with", async () => {
    const kek = await deriveKek(new Uint8Array(32).fill(1).buffer as ArrayBuffer);
    const wrapped = await wrapVaultKey(kek, await generateVaultKey());

    const tag = fromBase64Url(wrapped.wrapAuthTag);
    tag[0] ^= 0xff;

    await expect(
      unwrapVaultKey(kek, { ...wrapped, wrapAuthTag: toBase64Url(tag) })
    ).rejects.toThrow();
  });
});

describe("key hierarchy orchestration", () => {
  it("produces wire-safe registration material and keeps the vault key client-side", async () => {
    const result = await deriveRegistration("correct horse battery staple");

    expect(result.authVerifier).toMatch(/^[A-Za-z0-9_-]{43}$/);
    expect(result.kdfSalt).toMatch(/^[A-Za-z0-9_-]{22}$/);
    expect(result.kdfAlgorithm).toBe("PBKDF2-SHA256");
    expect(result.kdfIterations).toBe(600_000);
    expect(result.wrappedVaultKey).toMatch(/^[A-Za-z0-9_-]{43}$/);
    expect(result.vaultKey.extractable).toBe(true); // exportable only for the local wrap step
  });

  it("derives the same verifier from the same password and params (login)", async () => {
    const registration = await deriveRegistration("correct horse battery staple");

    const verifier = await deriveAuthVerifierForLogin("correct horse battery staple", registration);

    expect(verifier).toBe(registration.authVerifier);
  });

  it("derives a different verifier for a wrong password", async () => {
    const registration = await deriveRegistration("correct horse battery staple");

    const verifier = await deriveAuthVerifierForLogin("wrong password", registration);

    expect(verifier).not.toBe(registration.authVerifier);
  });

  it("unlocks the same vault key from the password and stored key material", async () => {
    const registration = await deriveRegistration("correct horse battery staple");

    const unlocked = await unlockVaultWithPassword("correct horse battery staple", registration);

    const plaintext = encoder.encode("vault item");
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const sealed = await crypto.subtle.encrypt(
      { name: "AES-GCM", iv },
      registration.vaultKey,
      plaintext
    );
    const opened = await crypto.subtle.decrypt({ name: "AES-GCM", iv }, unlocked, sealed);

    expect(new Uint8Array(opened)).toEqual(plaintext);
  });

  it("rejects unlock with a wrong password", async () => {
    const registration = await deriveRegistration("correct horse battery staple");

    await expect(unlockVaultWithPassword("wrong password", registration)).rejects.toThrow();
  });

  it("re-wraps the same vault key on password change", async () => {
    const registration = await deriveRegistration("old password");
    const change = await derivePasswordChange("old password", "new password", registration);

    expect(change.currentAuthVerifier).toBe(registration.authVerifier);
    expect(change.newAuthVerifier).not.toBe(registration.authVerifier);

    // The vault key survives: data encrypted before the change decrypts after.
    const plaintext = encoder.encode("persistent secret");
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const sealed = await crypto.subtle.encrypt(
      { name: "AES-GCM", iv },
      registration.vaultKey,
      plaintext
    );
    const opened = await crypto.subtle.decrypt({ name: "AES-GCM", iv }, change.vaultKey, sealed);

    expect(new Uint8Array(opened)).toEqual(plaintext);
  });
});
