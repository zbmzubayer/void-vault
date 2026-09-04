import type { VaultItemPayload, VaultItemType } from "@/lib/crypto";

export type {
  CardPayload,
  DecryptedFolder,
  DecryptedVaultItem,
  IdentityPayload,
  LoginPayload,
  NotePayload,
  VaultItemInput,
  VaultItemPayload,
  VaultItemType,
} from "@/lib/crypto";

export type VaultView = "all" | "favorites" | "trash";

export interface VaultFilters {
  view: VaultView;
  folderId: string | null;
  search: string;
  sort: VaultSort;
}

export type VaultSort = "updatedDesc" | "titleAsc";

export interface VaultItemFormValues {
  type: VaultItemType;
  title: string;
  folderId: string | null;
  payload: VaultItemPayload;
}
