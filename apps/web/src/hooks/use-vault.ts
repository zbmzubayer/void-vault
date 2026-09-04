import { useCallback } from "react";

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
import type { DecryptedVaultItem, VaultItemInput } from "@/types/vault.types";

const vaultKeys = {
  items: ["vault", "items"] as const,
  trash: ["vault", "items", "trash"] as const,
  folders: ["vault", "folders"] as const,
};

interface ItemsSnapshot {
  previousItems?: DecryptedVaultItem[];
}

interface ItemsAndTrashSnapshot {
  previousItems?: DecryptedVaultItem[];
  previousTrash?: DecryptedVaultItem[];
}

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

export function useCreateVaultItem() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createVaultItemService,
    onSuccess: () => {
      // Folder names render on sidebar + item badges alongside the new row.
      queryClient.invalidateQueries({ queryKey: vaultKeys.folders });
      queryClient.invalidateQueries({ queryKey: vaultKeys.items });
    },
  });
}

export function useUpdateVaultItem() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: VaultItemInput }) =>
      updateVaultItemService(id, input),
    // The favorite toggle only flips metadata, so reflect it immediately; full
    // edits still refetch onSettled because the ciphertext changed.
    onMutate: async ({ id, input }): Promise<ItemsSnapshot> => {
      await queryClient.cancelQueries({ queryKey: vaultKeys.items });
      const previousItems = queryClient.getQueryData<DecryptedVaultItem[]>(vaultKeys.items);
      if (previousItems) {
        queryClient.setQueryData<DecryptedVaultItem[]>(vaultKeys.items, (old) =>
          old?.map((item) =>
            item.id === id ? { ...item, isFavorite: input.isFavorite ?? item.isFavorite } : item
          )
        );
      }
      return { previousItems };
    },
    onError: (_error, _variables, context) => {
      if (context?.previousItems) {
        queryClient.setQueryData(vaultKeys.items, context.previousItems);
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: vaultKeys.items });
    },
  });
}

export function useTrashVaultItem() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: trashVaultItemService,
    onMutate: async (id): Promise<ItemsAndTrashSnapshot> => {
      await queryClient.cancelQueries({ queryKey: vaultKeys.items });
      await queryClient.cancelQueries({ queryKey: vaultKeys.trash });
      const previousItems = queryClient.getQueryData<DecryptedVaultItem[]>(vaultKeys.items);
      const previousTrash = queryClient.getQueryData<DecryptedVaultItem[]>(vaultKeys.trash);
      const item = previousItems?.find((entry) => entry.id === id);
      if (item) {
        queryClient.setQueryData<DecryptedVaultItem[]>(vaultKeys.items, (old) =>
          old?.filter((entry) => entry.id !== id)
        );
        queryClient.setQueryData<DecryptedVaultItem[]>(vaultKeys.trash, (old) =>
          old ? [...old, { ...item, isTrash: true }] : old
        );
      }
      return { previousItems, previousTrash };
    },
    onError: (_error, _id, context) => {
      if (context?.previousItems) {
        queryClient.setQueryData(vaultKeys.items, context.previousItems);
      }
      if (context?.previousTrash) {
        queryClient.setQueryData(vaultKeys.trash, context.previousTrash);
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: vaultKeys.items });
      queryClient.invalidateQueries({ queryKey: vaultKeys.trash });
    },
  });
}

export function useRestoreVaultItem() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: restoreVaultItemService,
    onMutate: async (id): Promise<ItemsAndTrashSnapshot> => {
      await queryClient.cancelQueries({ queryKey: vaultKeys.items });
      await queryClient.cancelQueries({ queryKey: vaultKeys.trash });
      const previousItems = queryClient.getQueryData<DecryptedVaultItem[]>(vaultKeys.items);
      const previousTrash = queryClient.getQueryData<DecryptedVaultItem[]>(vaultKeys.trash);
      const item = previousTrash?.find((entry) => entry.id === id);
      if (item) {
        queryClient.setQueryData<DecryptedVaultItem[]>(vaultKeys.trash, (old) =>
          old?.filter((entry) => entry.id !== id)
        );
        queryClient.setQueryData<DecryptedVaultItem[]>(vaultKeys.items, (old) =>
          old ? [...old, { ...item, isTrash: false }] : old
        );
      }
      return { previousItems, previousTrash };
    },
    onError: (_error, _id, context) => {
      if (context?.previousItems) {
        queryClient.setQueryData(vaultKeys.items, context.previousItems);
      }
      if (context?.previousTrash) {
        queryClient.setQueryData(vaultKeys.trash, context.previousTrash);
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: vaultKeys.trash });
      queryClient.invalidateQueries({ queryKey: vaultKeys.items });
    },
  });
}

export function usePurgeVaultItem() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: purgeVaultItemService,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: vaultKeys.trash });
    },
  });
}

export function useCreateFolder() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createFolderService,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: vaultKeys.folders });
      queryClient.invalidateQueries({ queryKey: vaultKeys.items });
    },
  });
}

export function useRenameFolder() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, name }: { id: string; name: string }) => renameFolderService(id, name),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: vaultKeys.folders });
      queryClient.invalidateQueries({ queryKey: vaultKeys.items });
    },
  });
}

export function useDeleteFolder() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteFolderService,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: vaultKeys.folders });
      queryClient.invalidateQueries({ queryKey: vaultKeys.items });
    },
  });
}

export function useAssignVaultItemFolder() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ itemId, folderId }: { itemId: string; folderId: string | null }) =>
      assignVaultItemFolderService(itemId, folderId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: vaultKeys.folders });
      queryClient.invalidateQueries({ queryKey: vaultKeys.items });
    },
  });
}

// Stable callback identity: `mutate` is referentially stable, so memoized rows
// keep skipping re-renders. Owns the VaultItemInput construction for the toggle.
export function useToggleFavorite() {
  const { mutate: updateItem } = useUpdateVaultItem();
  return useCallback(
    (item: DecryptedVaultItem) => {
      updateItem({
        id: item.id,
        input: {
          type: item.type,
          title: item.title,
          payload: item.payload,
          isFavorite: !item.isFavorite,
          folderId: item.folderId,
        },
      });
    },
    [updateItem]
  );
}
