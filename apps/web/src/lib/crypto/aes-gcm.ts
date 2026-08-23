/**
 * AES-256-GCM wrapping of the randomly generated vault key. WebCrypto returns
 * ciphertext and auth tag concatenated; the API stores them as separate fields,
 * so they are split/joined here.
 */

import { fromBase64Url, toBase64Url } from "./encoding";

const WRAP_IV_BYTES = 12;
const AUTH_TAG_BYTES = 16;

export interface WrappedKeyMaterial {
  wrappedVaultKey: string;
  wrapIv: string;
  wrapAuthTag: string;
}

export function generateVaultKey(): Promise<CryptoKey> {
  return crypto.subtle.generateKey({ name: "AES-GCM", length: 256 }, true, ["encrypt", "decrypt"]);
}

/** Wraps raw vault-key bytes. Internal — used by both wrap paths. */
export async function wrapRawVaultKey(
  kek: CryptoKey,
  rawVaultKey: ArrayBuffer
): Promise<WrappedKeyMaterial> {
  const iv = crypto.getRandomValues(new Uint8Array(WRAP_IV_BYTES));
  const wrapped = new Uint8Array(
    await crypto.subtle.encrypt({ name: "AES-GCM", iv: iv as BufferSource }, kek, rawVaultKey)
  );

  const ciphertext = wrapped.subarray(0, wrapped.length - AUTH_TAG_BYTES);
  const authTag = wrapped.subarray(wrapped.length - AUTH_TAG_BYTES);

  return {
    wrappedVaultKey: toBase64Url(ciphertext),
    wrapIv: toBase64Url(iv),
    wrapAuthTag: toBase64Url(authTag),
  };
}

export async function wrapVaultKey(
  kek: CryptoKey,
  vaultKey: CryptoKey
): Promise<WrappedKeyMaterial> {
  return wrapRawVaultKey(kek, await crypto.subtle.exportKey("raw", vaultKey));
}

/**
 * Unwraps the vault key to its raw bytes. Internal — the brief raw form is
 * needed to re-wrap with a new KEK on password change.
 */
export async function unwrapRawVaultKey(
  kek: CryptoKey,
  wrapped: WrappedKeyMaterial
): Promise<ArrayBuffer> {
  const ciphertext = fromBase64Url(wrapped.wrappedVaultKey);
  const authTag = fromBase64Url(wrapped.wrapAuthTag);
  const iv = fromBase64Url(wrapped.wrapIv);

  const combined = new Uint8Array(ciphertext.length + authTag.length);
  combined.set(ciphertext);
  combined.set(authTag, ciphertext.length);

  return crypto.subtle.decrypt(
    { name: "AES-GCM", iv: iv as BufferSource },
    kek,
    combined as BufferSource
  );
}

/**
 * Unwraps the vault key with the KEK. A wrong master password makes the
 * AES-GCM tag check fail here — a successful unwrap is the proof of correctness.
 * Returns a non-extractable CryptoKey.
 */
export async function unwrapVaultKey(
  kek: CryptoKey,
  wrapped: WrappedKeyMaterial
): Promise<CryptoKey> {
  return importVaultKey(await unwrapRawVaultKey(kek, wrapped));
}

export function importVaultKey(rawVaultKey: ArrayBuffer): Promise<CryptoKey> {
  return crypto.subtle.importKey("raw", rawVaultKey, { name: "AES-GCM", length: 256 }, false, [
    "encrypt",
    "decrypt",
  ]);
}
