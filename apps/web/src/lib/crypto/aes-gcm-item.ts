/**
 * AES-256-GCM helpers for encrypting individual vault-item fields.
 *
 * Each encryption uses a fresh 12-byte IV. The auth tag (16 bytes) is split from
 * the WebCrypto output so the API can store it in its own column for item data,
 * or packed into a self-contained envelope string for titles/folder names.
 */

import { fromBase64Url, toBase64Url } from "./encoding";

const ITEM_IV_BYTES = 12;
const ITEM_AUTH_TAG_BYTES = 16;
const ENVELOPE_SEPARATOR = ".";

export interface EncryptedBytes {
  ciphertext: string;
  iv: string;
  authTag: string;
}

/** Encrypts raw bytes; returns base64url-encoded ciphertext/iv/authTag. */
export async function encryptBytes(vaultKey: CryptoKey, data: Uint8Array): Promise<EncryptedBytes> {
  const iv = crypto.getRandomValues(new Uint8Array(ITEM_IV_BYTES));
  const encrypted = new Uint8Array(
    await crypto.subtle.encrypt(
      { name: "AES-GCM", iv: iv as unknown as BufferSource },
      vaultKey,
      data as BufferSource
    )
  );

  const ciphertext = encrypted.subarray(0, encrypted.length - ITEM_AUTH_TAG_BYTES);
  const authTag = encrypted.subarray(encrypted.length - ITEM_AUTH_TAG_BYTES);

  return {
    ciphertext: toBase64Url(ciphertext),
    iv: toBase64Url(iv),
    authTag: toBase64Url(authTag),
  };
}

/** Decrypts base64url-encoded ciphertext/iv/authTag back to raw bytes. */
export async function decryptBytes(
  vaultKey: CryptoKey,
  { ciphertext, iv, authTag }: EncryptedBytes
): Promise<Uint8Array> {
  const cipher = fromBase64Url(ciphertext);
  const tag = fromBase64Url(authTag);
  const nonce = fromBase64Url(iv);

  const combined = new Uint8Array(cipher.length + tag.length);
  combined.set(cipher);
  combined.set(tag, cipher.length);

  return new Uint8Array(
    await crypto.subtle.decrypt(
      { name: "AES-GCM", iv: nonce as unknown as BufferSource },
      vaultKey,
      combined as unknown as BufferSource
    )
  );
}

/**
 * Encrypts a UTF-8 string into a self-contained envelope:
 *   base64url(iv).base64url(ciphertext).base64url(authTag)
 * Used for titles and folder names where the API only has a single string column.
 */
export async function encryptString(vaultKey: CryptoKey, text: string): Promise<string> {
  const data = new TextEncoder().encode(text);
  const { ciphertext, iv, authTag } = await encryptBytes(vaultKey, data);
  return [iv, ciphertext, authTag].join(ENVELOPE_SEPARATOR);
}

/** Decrypts an envelope string back to a UTF-8 string. */
export async function decryptString(vaultKey: CryptoKey, envelope: string): Promise<string> {
  const parts = envelope.split(ENVELOPE_SEPARATOR);
  if (parts.length !== 3) {
    throw new Error("Invalid encrypted string envelope");
  }
  const [iv, ciphertext, authTag] = parts;
  const bytes = await decryptBytes(vaultKey, { ciphertext, iv, authTag });
  return new TextDecoder().decode(bytes);
}

/** Encrypts a JSON-serializable object into the API's encryptedData/iv/authTag shape. */
export async function encryptJson<T>(vaultKey: CryptoKey, value: T): Promise<EncryptedBytes> {
  return encryptBytes(vaultKey, new TextEncoder().encode(JSON.stringify(value)));
}

/** Decrypts the API's encryptedData/iv/authTag back into a JSON object. */
export async function decryptJson<T>(vaultKey: CryptoKey, encrypted: EncryptedBytes): Promise<T> {
  const bytes = await decryptBytes(vaultKey, encrypted);
  return JSON.parse(new TextDecoder().decode(bytes)) as T;
}
