"use client";

import { useCallback } from "react";

import { IconPlus, IconSearch, IconTrash } from "@tabler/icons-react";

import {
  usePurgeVaultItem,
  useRestoreVaultItem,
  useToggleFavorite,
  useTrashVaultItem,
} from "@/hooks/use-vault";
import type { DecryptedVaultItem, VaultView } from "@/types/vault.types";

import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";

import { VaultItemRow } from "./vault-item-row";

interface VaultItemListProps {
  items: DecryptedVaultItem[];
  isLoading: boolean;
  view: VaultView;
  hasSearch: boolean;
  selectedId: string | null;
  onSelectItem: (id: string) => void;
  onCreateItem: () => void;
  onArrowKeyNav: () => void;
}

export function VaultItemList({
  items,
  isLoading,
  view,
  hasSearch,
  selectedId,
  onSelectItem,
  onCreateItem,
  onArrowKeyNav,
}: VaultItemListProps) {
  const toggleFavorite = useToggleFavorite();
  const { mutate: trashItem } = useTrashVaultItem();
  const { mutate: restoreItem } = useRestoreVaultItem();
  const { mutate: purgeItem } = usePurgeVaultItem();

  // Stable identities so memoized rows skip re-renders when unrelated props change.
  const handleTrash = useCallback((item: DecryptedVaultItem) => trashItem(item.id), [trashItem]);

  const handleRestore = useCallback(
    (item: DecryptedVaultItem) => restoreItem(item.id),
    [restoreItem]
  );

  const handlePurge = useCallback((item: DecryptedVaultItem) => purgeItem(item.id), [purgeItem]);

  return (
    <ScrollArea className="flex-1 px-4 py-4">
      {isLoading && (
        <div className="flex flex-col gap-3">
          <Skeleton className="h-16 w-full" />
          <Skeleton className="h-16 w-full" />
          <Skeleton className="h-16 w-full" />
        </div>
      )}

      {!isLoading && items.length === 0 && (
        <EmptyState
          icon={
            view === "trash" ? <IconTrash className="size-8" /> : <IconSearch className="size-8" />
          }
          title={view === "trash" ? "Trash is empty" : "No items found"}
          description={
            view === "trash"
              ? "Items you move to trash will appear here."
              : hasSearch
                ? "Try a different search term."
                : "Add your first vault item to get started."
          }
          action={
            view !== "trash" ? (
              <Button size="sm" onClick={onCreateItem}>
                <IconPlus className="size-4" />
                New item
              </Button>
            ) : undefined
          }
        />
      )}

      <div
        className="flex flex-col gap-3"
        onKeyDown={(event) => {
          if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
          const row = (event.target as HTMLElement).closest?.("[data-item-id]");
          if (!row) return;
          const currentId = row.getAttribute("data-item-id");
          const index = items.findIndex((item) => item.id === currentId);
          if (index === -1) return;
          const next = items[event.key === "ArrowDown" ? index + 1 : index - 1];
          if (!next) return;
          event.preventDefault();
          onArrowKeyNav();
          onSelectItem(next.id);
          document.querySelector<HTMLElement>(`[data-item-id="${CSS.escape(next.id)}"]`)?.focus();
        }}
      >
        {items.map((item) => (
          <VaultItemRow
            key={item.id}
            item={item}
            selected={item.id === selectedId}
            onSelect={onSelectItem}
            onToggleFavorite={toggleFavorite}
            onTrash={handleTrash}
            onRestore={view === "trash" ? handleRestore : undefined}
            onPurge={view === "trash" ? handlePurge : undefined}
          />
        ))}
      </div>
    </ScrollArea>
  );
}
