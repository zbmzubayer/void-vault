export type { WrappedKeyMaterial } from "./aes-gcm";
export { unwrapVaultKey, wrapVaultKey } from "./aes-gcm";
export { fromBase64Url, toBase64Url } from "./encoding";
export { deriveAuthVerifier, deriveKek } from "./hkdf";
export {
  DEFAULT_KDF_ITERATIONS,
  deriveMasterKey,
  generateKdfSalt,
  KDF_ALGORITHM,
} from "./kdf";
export type {
  KdfParamsPayload,
  KeyMaterialPayload,
  RegistrationCrypto,
} from "./vault-keys";
export {
  deriveAuthVerifierForLogin,
  derivePasswordChange,
  deriveRegistration,
  unlockVaultWithPassword,
} from "./vault-keys";
