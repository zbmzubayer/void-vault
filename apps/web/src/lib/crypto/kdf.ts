/**
 * Master-key derivation via native WebCrypto PBKDF2-HMAC-SHA256.
 * The master key never leaves the client.
 */

export const KDF_ALGORITHM = "PBKDF2-SHA256";
export const DEFAULT_KDF_ITERATIONS = 600_000;
export const KDF_SALT_BYTES = 16;
const MASTER_KEY_BITS = 256;

export interface KdfParams {
  iterations: number;
  salt: Uint8Array;
}

export function generateKdfSalt(): Uint8Array {
  return crypto.getRandomValues(new Uint8Array(KDF_SALT_BYTES));
}

export async function deriveMasterKey(password: string, params: KdfParams): Promise<ArrayBuffer> {
  const baseKey = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(password),
    "PBKDF2",
    false,
    ["deriveBits"]
  );

  return crypto.subtle.deriveBits(
    {
      name: "PBKDF2",
      salt: params.salt as BufferSource,
      iterations: params.iterations,
      hash: "SHA-256",
    },
    baseKey,
    MASTER_KEY_BITS
  );
}
