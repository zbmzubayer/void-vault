import { apiFetchClient } from "@/lib/api-client";
import {
  deriveAuthVerifierForLogin,
  derivePasswordChange,
  deriveRegistration,
  unlockVaultWithPassword,
} from "@/lib/crypto";
import { setVaultKey } from "@/lib/vault-key-store";
import type {
  AuthSessionResponseDto,
  AuthUserResponseDto,
  KdfParamsResponseDto,
  KeyMaterialResponseDto,
} from "@/types/client";
import type { LoginDto, RegisterDto } from "@/validations/auth.dto";

/**
 * Registration runs the full key ceremony in the browser: derive the master
 * key, produce the auth verifier, generate and wrap the vault key. The raw
 * password never leaves the device.
 */
export const registerService = async (data: Omit<RegisterDto, "confirmPassword">) => {
  const cryptoPayload = await deriveRegistration(data.password);

  const user = await apiFetchClient<AuthUserResponseDto>("/auth/register", {
    method: "POST",
    body: {
      name: data.name,
      email: data.email,
      authVerifier: cryptoPayload.authVerifier,
      kdfAlgorithm: cryptoPayload.kdfAlgorithm,
      kdfIterations: cryptoPayload.kdfIterations,
      kdfSalt: cryptoPayload.kdfSalt,
      wrappedVaultKey: cryptoPayload.wrappedVaultKey,
      wrapIv: cryptoPayload.wrapIv,
      wrapAuthTag: cryptoPayload.wrapAuthTag,
    },
    skipAuth: true,
  });

  setVaultKey(cryptoPayload.vaultKey);
  return user;
};

/**
 * Login is two steps: fetch the per-user KDF params (pre-login), derive the
 * auth verifier locally, then authenticate. On success the vault key is
 * unwrapped in memory while the password is still in scope.
 */
export const loginService = async (data: LoginDto) => {
  const kdfParams = await apiFetchClient<KdfParamsResponseDto>("/auth/kdf-params", {
    method: "POST",
    body: { email: data.email },
    skipAuth: true,
  });

  const authVerifier = await deriveAuthVerifierForLogin(data.password, kdfParams);

  const session = await apiFetchClient<AuthSessionResponseDto>("/auth/login", {
    method: "POST",
    body: { email: data.email, authVerifier },
    skipAuth: true,
  });

  const vaultKey = await unlockVaultWithPassword(data.password, session.keyMaterial);
  setVaultKey(vaultKey);

  return session;
};

/** Key material for the authenticated user — used by the unlock flow. */
export const getKeyMaterialService = async () => {
  return await apiFetchClient<KeyMaterialResponseDto>("/auth/keys", { method: "GET" });
};

/** Current authenticated user profile. */
export const getMeService = async (): Promise<AuthUserResponseDto> => {
  return await apiFetchClient<AuthUserResponseDto>("/auth/me", { method: "GET" });
};

/** Logs the user out and revokes the session server-side. */
export const logoutService = async (): Promise<void> => {
  await apiFetchClient("/auth/logout", { method: "POST" });
};

/** Re-derives the master key and unwraps the vault key after a page reload. */
export const unlockVaultService = async (password: string) => {
  const keyMaterial = await getKeyMaterialService();
  const vaultKey = await unlockVaultWithPassword(password, keyMaterial);
  setVaultKey(vaultKey);
};

/**
 * Changes the master password: re-wraps the same vault key with a KEK derived
 * from the new password. The server revokes all sessions on success.
 */
export const changePasswordService = async (data: {
  currentPassword: string;
  newPassword: string;
}) => {
  const keyMaterial = await getKeyMaterialService();
  const cryptoPayload = await derivePasswordChange(
    data.currentPassword,
    data.newPassword,
    keyMaterial
  );

  await apiFetchClient<{ success: boolean }>("/auth/change-password", {
    method: "POST",
    body: {
      currentAuthVerifier: cryptoPayload.currentAuthVerifier,
      newAuthVerifier: cryptoPayload.newAuthVerifier,
      kdfAlgorithm: cryptoPayload.kdfAlgorithm,
      kdfIterations: cryptoPayload.kdfIterations,
      kdfSalt: cryptoPayload.kdfSalt,
      wrappedVaultKey: cryptoPayload.wrappedVaultKey,
      wrapIv: cryptoPayload.wrapIv,
      wrapAuthTag: cryptoPayload.wrapAuthTag,
    },
  });

  setVaultKey(cryptoPayload.vaultKey);
};
