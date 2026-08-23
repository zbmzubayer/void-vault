/**
 * High-level orchestration of the zero-knowledge key hierarchy:
 *
 *   master password ──PBKDF2──▶ masterKey (never leaves the client)
 *     ├─HKDF("auth-verifier")──▶ authVerifier (sent to the API)
 *     └─HKDF("key-encryption")─▶ KEK ──AES-GCM──▶ wraps the random vault key
 */

import {
  generateVaultKey,
  importVaultKey,
  unwrapRawVaultKey,
  unwrapVaultKey,
  type WrappedKeyMaterial,
  wrapRawVaultKey,
  wrapVaultKey,
} from "./aes-gcm";
import { fromBase64Url, toBase64Url } from "./encoding";
import { deriveAuthVerifier, deriveKek } from "./hkdf";
import { DEFAULT_KDF_ITERATIONS, deriveMasterKey, generateKdfSalt, KDF_ALGORITHM } from "./kdf";

export interface KdfParamsPayload {
  kdfAlgorithm: string;
  kdfIterations: number;
  kdfSalt: string;
}

export interface KeyMaterialPayload extends KdfParamsPayload, WrappedKeyMaterial {}

export interface RegistrationCrypto {
  authVerifier: string;
  kdfAlgorithm: string;
  kdfIterations: number;
  kdfSalt: string;
  wrappedVaultKey: string;
  wrapIv: string;
  wrapAuthTag: string;
  /** The unwrapped vault key — held in memory, never sent anywhere. */
  vaultKey: CryptoKey;
}

export async function deriveRegistration(password: string): Promise<RegistrationCrypto> {
  const salt = generateKdfSalt();
  const masterKey = await deriveMasterKey(password, {
    iterations: DEFAULT_KDF_ITERATIONS,
    salt,
  });

  const [authVerifier, kek, vaultKey] = await Promise.all([
    deriveAuthVerifier(masterKey),
    deriveKek(masterKey),
    generateVaultKey(),
  ]);

  const wrapped = await wrapVaultKey(kek, vaultKey);

  return {
    authVerifier,
    kdfAlgorithm: KDF_ALGORITHM,
    kdfIterations: DEFAULT_KDF_ITERATIONS,
    kdfSalt: toBase64Url(salt),
    ...wrapped,
    vaultKey,
  };
}

/** Derives the credential for a login attempt from pre-login KDF params. */
export async function deriveAuthVerifierForLogin(
  password: string,
  params: KdfParamsPayload
): Promise<string> {
  const masterKey = await deriveMasterKey(password, {
    iterations: params.kdfIterations,
    salt: fromBase64Url(params.kdfSalt),
  });

  return deriveAuthVerifier(masterKey);
}

/**
 * Unlocks the vault after a successful login, while the master password is
 * still in scope. Returns the non-extractable vault key.
 */
export async function unlockVaultWithPassword(
  password: string,
  keyMaterial: KeyMaterialPayload
): Promise<CryptoKey> {
  const masterKey = await deriveMasterKey(password, {
    iterations: keyMaterial.kdfIterations,
    salt: fromBase64Url(keyMaterial.kdfSalt),
  });
  const kek = await deriveKek(masterKey);

  return unwrapVaultKey(kek, keyMaterial);
}

/** Re-wraps the (unchanged) vault key with a KEK derived from a new password. */
export async function derivePasswordChange(
  currentPassword: string,
  newPassword: string,
  keyMaterial: KeyMaterialPayload
) {
  // The raw vault key exists only for the duration of the re-wrap.
  const currentMasterKey = await deriveMasterKey(currentPassword, {
    iterations: keyMaterial.kdfIterations,
    salt: fromBase64Url(keyMaterial.kdfSalt),
  });
  const currentKek = await deriveKek(currentMasterKey);
  const rawVaultKey = await unwrapRawVaultKey(currentKek, keyMaterial);
  const vaultKey = await importVaultKey(rawVaultKey);

  const salt = generateKdfSalt();
  const masterKey = await deriveMasterKey(newPassword, {
    iterations: DEFAULT_KDF_ITERATIONS,
    salt,
  });
  const [newAuthVerifier, kek] = await Promise.all([
    deriveAuthVerifier(masterKey),
    deriveKek(masterKey),
  ]);
  const currentAuthVerifier = await deriveAuthVerifier(currentMasterKey);
  const wrapped = await wrapRawVaultKey(kek, rawVaultKey);

  return {
    currentAuthVerifier,
    newAuthVerifier,
    kdfAlgorithm: KDF_ALGORITHM,
    kdfIterations: DEFAULT_KDF_ITERATIONS,
    kdfSalt: toBase64Url(salt),
    ...wrapped,
    vaultKey,
  };
}
