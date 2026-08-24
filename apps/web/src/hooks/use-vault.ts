import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import {
  assignVaultItemFolderService,
  createFolderService,
  createVaultItemService,
  deleteFolderService,
  listFoldersService,
  listTrashService,
  listVaultItemsService,
  purgeVaultItemService,
  renameFolderService,
  restoreVaultItemService,
  trashVaultItemService,
  updateVaultItemService,
} from "@/services/vault.api";
import type { VaultItemInput } from "@/types/vault.types";

const vaultKeys = {
  items: ["vault", "items"] as const,
  trash: ["vault", "items", "trash"] as const,
  folders: ["vault", "folders"] as const,
};

export function useVaultItems(options: { enabled?: boolean } = {}) {
  return useQuery({
    queryKey: vaultKeys.items,
    queryFn: listVaultItemsService,
    enabled: options.enabled,
    retry: (failureCount, error) => {
      if (error instanceof Error && error.name === "VaultLockedError") return false;
      return failureCount < 3;
    },
  });
}

export function useTrashItems(options: { enabled?: boolean } = {}) {
  return useQuery({
    queryKey: vaultKeys.trash,
    queryFn: listTrashService,
    enabled: options.enabled,
    retry: (failureCount, error) => {
      if (error instanceof Error && error.name === "VaultLockedError") return false;
      return failureCount < 3;
    },
  });
}

export function useFolders() {
  return useQuery({
    queryKey: vaultKeys.folders,
    queryFn: listFoldersService,
    retry: (failureCount, error) => {
      if (error instanceof Error && error.name === "VaultLockedError") return false;
      return failureCount < 3;
    },
  });
}

function useInvalidateVault() {
  const queryClient = useQueryClient();
  return () => {
    queryClient.invalidateQueries({ queryKey: vaultKeys.items });
    queryClient.invalidateQueries({ queryKey: vaultKeys.trash });
    queryClient.invalidateQueries({ queryKey: vaultKeys.folders });
  };
}

export function useCreateVaultItem() {
  const invalidate = useInvalidateVault();
  return useMutation({
    mutationFn: createVaultItemService,
    onSuccess: invalidate,
  });
}

export function useUpdateVaultItem() {
  const invalidate = useInvalidateVault();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: VaultItemInput }) =>
      updateVaultItemService(id, input),
    onSuccess: invalidate,
  });
}

export function useTrashVaultItem() {
  const invalidate = useInvalidateVault();
  return useMutation({
    mutationFn: trashVaultItemService,
    onSuccess: invalidate,
  });
}

export function useRestoreVaultItem() {
  const invalidate = useInvalidateVault();
  return useMutation({
    mutationFn: restoreVaultItemService,
    onSuccess: invalidate,
  });
}

export function usePurgeVaultItem() {
  const invalidate = useInvalidateVault();
  return useMutation({
    mutationFn: purgeVaultItemService,
    onSuccess: invalidate,
  });
}

export function useCreateFolder() {
  const invalidate = useInvalidateVault();
  return useMutation({
    mutationFn: createFolderService,
    onSuccess: invalidate,
  });
}

export function useRenameFolder() {
  const invalidate = useInvalidateVault();
  return useMutation({
    mutationFn: ({ id, name }: { id: string; name: string }) => renameFolderService(id, name),
    onSuccess: invalidate,
  });
}

export function useDeleteFolder() {
  const invalidate = useInvalidateVault();
  return useMutation({
    mutationFn: deleteFolderService,
    onSuccess: invalidate,
  });
}

export function useAssignVaultItemFolder() {
  const invalidate = useInvalidateVault();
  return useMutation({
    mutationFn: ({ itemId, folderId }: { itemId: string; folderId: string | null }) =>
      assignVaultItemFolderService(itemId, folderId),
    onSuccess: invalidate,
  });
}
