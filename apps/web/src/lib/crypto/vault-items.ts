/**
 * High-level vault-item encryption/decryption orchestration.
 *
 * Uses the in-memory vault key to turn plaintext item models into the wire format
 * the API expects (ciphertext only) and back again.
 */

import type {
  CreateVaultItemRequestDto,
  FolderResponseDto,
  UpdateVaultItemRequestDto,
  VaultItemResponseDto,
  VaultItemType,
  VaultItemWithFolderResponseDto,
} from "@/types/client";

export type { VaultItemType };

import { decryptJson, decryptString, encryptJson, encryptString } from "./aes-gcm-item";

export interface LoginPayload {
  email?: string;
  username?: string;
  password?: string;
  totpSecret?: string; // base32 secret or full otpauth:// URI, stored as entered
  url?: string;
  notes?: string;
}

export interface NotePayload {
  text?: string;
}

export type VaultItemPayload = LoginPayload | NotePayload;

export interface DecryptedVaultItem {
  id: string;
  type: VaultItemType;
  title: string;
  payload: VaultItemPayload;
  isFavorite: boolean;
  isTrash: boolean;
  folderId: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface DecryptedFolder {
  id: string;
  name: string;
  createdAt: string;
  updatedAt: string;
}

export interface VaultItemInput {
  type: VaultItemType;
  title: string;
  payload: VaultItemPayload;
  isFavorite?: boolean;
  folderId?: string | null;
}

function assertUnreachable(type: never): never {
  throw new Error(`Unsupported vault item type: ${String(type)}`);
}

function _defaultPayload(type: VaultItemType): VaultItemPayload {
  switch (type) {
    case "LOGIN":
    case "NOTE":
      return {};
    case "CARD":
    case "BANK_ACCOUNT":
    case "IDENTITY":
      throw new Error(`${type} items are not yet supported`);
    default:
      return assertUnreachable(type);
  }
}

function validatePayload(type: VaultItemType, payload: VaultItemPayload): VaultItemPayload {
  switch (type) {
    case "LOGIN": {
      const login = payload as LoginPayload;
      return {
        email: login.email || undefined,
        username: login.username || undefined,
        password: login.password || undefined,
        totpSecret: login.totpSecret || undefined,
        url: login.url || undefined,
        notes: login.notes || undefined,
      };
    }
    case "NOTE": {
      const note = payload as NotePayload;
      return { text: note.text || undefined };
    }
    case "CARD":
    case "BANK_ACCOUNT":
    case "IDENTITY":
      throw new Error(`${type} items are not yet supported`);
    default:
      return assertUnreachable(type);
  }
}

export async function encryptVaultItem(
  vaultKey: CryptoKey,
  input: VaultItemInput
): Promise<CreateVaultItemRequestDto> {
  const [encryptedTitle, encryptedData] = await Promise.all([
    encryptString(vaultKey, input.title),
    encryptJson(vaultKey, input.payload),
  ]);

  return {
    type: input.type,
    encryptedTitle,
    encryptedData: encryptedData.ciphertext,
    iv: encryptedData.iv,
    authTag: encryptedData.authTag,
    isFavorite: input.isFavorite ?? false,
    folderId: input.folderId ?? undefined,
  };
}

export async function encryptVaultItemUpdate(
  vaultKey: CryptoKey,
  input: VaultItemInput
): Promise<UpdateVaultItemRequestDto> {
  const [encryptedTitle, encryptedData] = await Promise.all([
    encryptString(vaultKey, input.title),
    encryptJson(vaultKey, input.payload),
  ]);

  return {
    type: input.type,
    encryptedTitle,
    encryptedData: encryptedData.ciphertext,
    iv: encryptedData.iv,
    authTag: encryptedData.authTag,
    isFavorite: input.isFavorite ?? false,
    folderId: input.folderId ?? undefined,
  };
}

export async function decryptVaultItem(
  vaultKey: CryptoKey,
  item: VaultItemResponseDto | VaultItemWithFolderResponseDto
): Promise<DecryptedVaultItem> {
  const [title, payload] = await Promise.all([
    decryptString(vaultKey, item.encryptedTitle),
    decryptJson<VaultItemPayload>(vaultKey, {
      ciphertext: item.encryptedData,
      iv: item.iv,
      authTag: item.authTag,
    }),
  ]);

  return {
    id: item.id,
    type: item.type,
    title,
    payload: validatePayload(item.type, payload),
    isFavorite: item.isFavorite,
    isTrash: item.isTrash,
    folderId: item.folderId as string | null,
    createdAt: item.createdAt,
    updatedAt: item.updatedAt,
  };
}

export async function encryptFolderName(vaultKey: CryptoKey, name: string): Promise<string> {
  return encryptString(vaultKey, name);
}

export async function decryptFolder(
  vaultKey: CryptoKey,
  folder: FolderResponseDto
): Promise<DecryptedFolder> {
  return {
    id: folder.id,
    name: await decryptString(vaultKey, folder.encryptedName),
    createdAt: folder.createdAt,
    updatedAt: folder.updatedAt,
  };
}
