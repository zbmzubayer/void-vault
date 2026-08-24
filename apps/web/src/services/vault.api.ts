import { apiFetchClient } from "@/lib/api-client";
import {
  decryptFolder,
  decryptVaultItem,
  encryptFolderName,
  encryptVaultItem,
  encryptVaultItemUpdate,
  type VaultItemInput,
} from "@/lib/crypto";
import { getVaultKey } from "@/lib/vault-key-store";
import type {
  AssignVaultItemFolderRequestDto,
  CreateFolderRequestDto,
  CreateVaultItemRequestDto,
  FolderResponseDto,
  UpdateFolderRequestDto,
  UpdateVaultItemRequestDto,
  VaultItemWithFolderResponseDto,
} from "@/types/client";
import type { DecryptedFolder, DecryptedVaultItem } from "@/types/vault.types";

export class VaultLockedError extends Error {
  constructor() {
    super("Vault is locked. Please enter your master password.");
    this.name = "VaultLockedError";
  }
}

function requireVaultKey(): CryptoKey {
  const key = getVaultKey();
  if (!key) {
    throw new VaultLockedError();
  }
  return key;
}

// Vault items

export async function listVaultItemsService(): Promise<DecryptedVaultItem[]> {
  const key = requireVaultKey();
  const items = await apiFetchClient<VaultItemWithFolderResponseDto[]>("/vault/items", {
    method: "GET",
  });
  return Promise.all(items.map((item) => decryptVaultItem(key, item)));
}

export async function listTrashService(): Promise<DecryptedVaultItem[]> {
  const key = requireVaultKey();
  const items = await apiFetchClient<VaultItemWithFolderResponseDto[]>("/vault/items/trash", {
    method: "GET",
  });
  return Promise.all(items.map((item) => decryptVaultItem(key, item)));
}

export async function createVaultItemService(input: VaultItemInput): Promise<DecryptedVaultItem> {
  const key = requireVaultKey();
  const body: CreateVaultItemRequestDto = await encryptVaultItem(key, input);
  const item = await apiFetchClient<VaultItemWithFolderResponseDto>("/vault/items", {
    method: "POST",
    body,
  });
  return decryptVaultItem(key, item);
}

export async function updateVaultItemService(
  id: string,
  input: VaultItemInput
): Promise<DecryptedVaultItem> {
  const key = requireVaultKey();
  const body: UpdateVaultItemRequestDto = await encryptVaultItemUpdate(key, input);
  const item = await apiFetchClient<VaultItemWithFolderResponseDto>(`/vault/items/${id}`, {
    method: "PATCH",
    body,
  });
  return decryptVaultItem(key, item);
}

export async function assignVaultItemFolderService(
  itemId: string,
  folderId: string | null
): Promise<void> {
  const body: AssignVaultItemFolderRequestDto = { folderId };
  await apiFetchClient(`/vault/items/${itemId}/folder`, {
    method: "PATCH",
    body,
  });
}

export async function trashVaultItemService(id: string): Promise<void> {
  await apiFetchClient(`/vault/items/${id}/soft`, { method: "DELETE" });
}

export async function restoreVaultItemService(id: string): Promise<void> {
  await apiFetchClient(`/vault/items/${id}`, {
    method: "PATCH",
    body: { isTrash: false },
  });
}

export async function purgeVaultItemService(id: string): Promise<void> {
  await apiFetchClient(`/vault/items/${id}/purge`, { method: "DELETE" });
}

// Folders

export async function listFoldersService(): Promise<DecryptedFolder[]> {
  const key = requireVaultKey();
  const folders = await apiFetchClient<FolderResponseDto[]>("/vault/folders", { method: "GET" });
  return Promise.all(folders.map((folder) => decryptFolder(key, folder)));
}

export async function createFolderService(name: string): Promise<DecryptedFolder> {
  const key = requireVaultKey();
  const body: CreateFolderRequestDto = {
    encryptedName: await encryptFolderName(key, name),
  };
  const folder = await apiFetchClient<FolderResponseDto>("/vault/folders", {
    method: "POST",
    body,
  });
  return decryptFolder(key, folder);
}

export async function renameFolderService(id: string, name: string): Promise<DecryptedFolder> {
  const key = requireVaultKey();
  const body: UpdateFolderRequestDto = {
    encryptedName: await encryptFolderName(key, name),
  };
  const folder = await apiFetchClient<FolderResponseDto>(`/vault/folders/${id}`, {
    method: "PATCH",
    body,
  });
  return decryptFolder(key, folder);
}

export async function deleteFolderService(id: string): Promise<void> {
  await apiFetchClient(`/vault/folders/${id}`, { method: "DELETE" });
}
