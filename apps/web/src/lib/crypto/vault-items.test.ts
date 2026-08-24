import { describe, expect, it } from "vitest";

import {
  decryptBytes,
  decryptJson,
  decryptString,
  encryptBytes,
  encryptJson,
  encryptString,
} from "./aes-gcm-item";

describe("aes-gcm-item", () => {
  async function generateTestKey(): Promise<CryptoKey> {
    return crypto.subtle.generateKey({ name: "AES-GCM", length: 256 }, true, [
      "encrypt",
      "decrypt",
    ]);
  }

  it("round-trips bytes", async () => {
    const key = await generateTestKey();
    const plaintext = new TextEncoder().encode("hello vault");
    const encrypted = await encryptBytes(key, plaintext);

    expect(encrypted.ciphertext).toBeDefined();
    expect(encrypted.iv).toBeDefined();
    expect(encrypted.authTag).toBeDefined();

    const decrypted = await decryptBytes(key, encrypted);
    expect(new TextDecoder().decode(decrypted)).toEqual("hello vault");
  });

  it("round-trips strings via envelope", async () => {
    const key = await generateTestKey();
    const envelope = await encryptString(key, "My Bank Login");
    const decrypted = await decryptString(key, envelope);
    expect(decrypted).toEqual("My Bank Login");
  });

  it("round-trips JSON", async () => {
    const key = await generateTestKey();
    const payload = { username: "alice", password: "secret", url: "https://example.com" };
    const encrypted = await encryptJson(key, payload);
    const decrypted = await decryptJson<typeof payload>(key, encrypted);
    expect(decrypted).toEqual(payload);
  });

  it("fails with wrong key", async () => {
    const key1 = await generateTestKey();
    const key2 = await generateTestKey();
    const encrypted = await encryptString(key1, "secret");
    await expect(decryptString(key2, encrypted)).rejects.toThrow();
  });

  it("fails on tampered ciphertext", async () => {
    const key = await generateTestKey();
    const encrypted = await encryptBytes(key, new TextEncoder().encode("secret"));

    // Flip a bit in the ciphertext
    const corruptedCipher = Buffer.from(encrypted.ciphertext, "base64url");
    corruptedCipher[0] ^= 1;
    encrypted.ciphertext = corruptedCipher.toString("base64url");

    await expect(decryptBytes(key, encrypted)).rejects.toThrow();
  });

  it("fails on tampered auth tag", async () => {
    const key = await generateTestKey();
    const encrypted = await encryptBytes(key, new TextEncoder().encode("secret"));

    const corruptedTag = Buffer.from(encrypted.authTag, "base64url");
    corruptedTag[0] ^= 1;
    encrypted.authTag = corruptedTag.toString("base64url");

    await expect(decryptBytes(key, encrypted)).rejects.toThrow();
  });

  it("fails on invalid envelope format", async () => {
    const key = await generateTestKey();
    await expect(decryptString(key, "not.an.envelope")).rejects.toThrow();
  });

  it("uses a fresh IV on every encryption", async () => {
    const key = await generateTestKey();
    const a = await encryptBytes(key, new TextEncoder().encode("x"));
    const b = await encryptBytes(key, new TextEncoder().encode("x"));
    expect(a.iv).not.toEqual(b.iv);
  });
});
