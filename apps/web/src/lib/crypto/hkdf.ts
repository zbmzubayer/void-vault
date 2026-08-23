/**
 * HKDF-SHA256 domain separation: from the master key we derive two
 * cryptographically independent secrets — the auth verifier (the only
 * credential ever sent to the server) and the key-encryption key (KEK).
 */

import { toBase64Url } from "./encoding";

const INFO = {
  authVerifier: "void-vault/auth-verifier",
  keyEncryption: "void-vault/key-encryption",
} as const;

async function hkdf(masterKey: ArrayBuffer, info: string): Promise<ArrayBuffer> {
  const ikm = await crypto.subtle.importKey("raw", masterKey, "HKDF", false, ["deriveBits"]);

  return crypto.subtle.deriveBits(
    {
      name: "HKDF",
      hash: "SHA-256",
      salt: new Uint8Array(32),
      info: new TextEncoder().encode(info),
    },
    ikm,
    256
  );
}

/** The credential sent to the API in place of the password. */
export async function deriveAuthVerifier(masterKey: ArrayBuffer): Promise<string> {
  return toBase64Url(new Uint8Array(await hkdf(masterKey, INFO.authVerifier)));
}

/** AES-GCM key used only to wrap/unwrap the vault key. Never exported. */
export async function deriveKek(masterKey: ArrayBuffer): Promise<CryptoKey> {
  return crypto.subtle.importKey(
    "raw",
    await hkdf(masterKey, INFO.keyEncryption),
    "AES-GCM",
    false,
    ["encrypt", "decrypt"]
  );
}
