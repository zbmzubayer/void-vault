"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";

import { IconHeart, IconSearch, IconSortAscending, IconTrash } from "@tabler/icons-react";

import {
  usePurgeVaultItem,
  useRestoreVaultItem,
  useTrashItems,
  useTrashVaultItem,
  useUpdateVaultItem,
  useVaultItems,
} from "@/hooks/use-vault";
import type {
  DecryptedVaultItem,
  LoginPayload,
  VaultItemInput,
  VaultView,
} from "@/types/vault.types";

import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Select,
  SelectItem,
  SelectPopup,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";

import { VaultItemDialog } from "./vault-item-dialog";
import { VaultItemRow } from "./vault-item-row";

const sortOptions = [
  { value: "updatedDesc", label: "Recently updated" },
  { value: "titleAsc", label: "Title (A–Z)" },
];

function viewTitle(view: VaultView, folderName?: string): string {
  if (folderName) return folderName;
  switch (view) {
    case "favorites":
      return "Favorites";
    case "trash":
      return "Trash";
    default:
      return "All items";
  }
}

export function VaultItemList() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const view = (searchParams.get("view") ?? "all") as VaultView;
  const folderId = searchParams.get("folder");
  const search = searchParams.get("search") ?? "";
  const sort = (searchParams.get("sort") ?? "updatedDesc") as "updatedDesc" | "titleAsc";

  const { data: activeItems, isLoading: activeItemsLoading } = useVaultItems({
    enabled: view !== "trash",
  });
  const { data: trashItems, isLoading: trashItemsLoading } = useTrashItems({
    enabled: view === "trash",
  });

  const items = view === "trash" ? trashItems : activeItems;
  const isLoading = view === "trash" ? trashItemsLoading : activeItemsLoading;

  const updateItem = useUpdateVaultItem();
  const trashItem = useTrashVaultItem();
  const restoreItem = useRestoreVaultItem();
  const purgeItem = usePurgeVaultItem();

  const [selectedItem, setSelectedItem] = useState<DecryptedVaultItem | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);

  const filteredItems = useMemo(() => {
    let result = items ?? [];

    if (view === "favorites") {
      result = result.filter((item) => item.isFavorite && !item.isTrash);
    } else if (view === "trash") {
      result = result.filter((item) => item.isTrash);
    } else {
      result = result.filter((item) => !item.isTrash);
    }

    if (folderId) {
      result = result.filter((item) => item.folderId === folderId);
    }

    if (search.trim()) {
      const query = search.toLowerCase();
      result = result.filter((item) => {
        if (item.title.toLowerCase().includes(query)) return true;
        if (item.type === "LOGIN") {
          const payload = item.payload as LoginPayload;
          if (payload.username.toLowerCase().includes(query)) return true;
          if (payload.url?.toLowerCase().includes(query)) return true;
        }
        return false;
      });
    }

    return [...result].sort((a, b) => {
      if (sort === "updatedDesc") {
        return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
      }
      return a.title.localeCompare(b.title);
    });
  }, [items, view, folderId, search, sort]);

  function handleSortChange(value: unknown) {
    const sortValue = value as string;
    const params = new URLSearchParams(searchParams);
    if (sortValue === "updatedDesc") {
      params.delete("sort");
    } else {
      params.set("sort", sortValue);
    }
    router.replace(`/vault?${params.toString()}`, { scroll: false });
  }

  function handleToggleFavorite(item: DecryptedVaultItem) {
    const input: VaultItemInput = {
      type: item.type,
      title: item.title,
      payload: item.payload,
      isFavorite: !item.isFavorite,
      folderId: item.folderId,
    };
    updateItem.mutate({ id: item.id, input });
  }

  function handleTrash(item: DecryptedVaultItem) {
    trashItem.mutate(item.id);
  }

  function handleRestore(item: DecryptedVaultItem) {
    restoreItem.mutate(item.id);
  }

  function handlePurge(item: DecryptedVaultItem) {
    purgeItem.mutate(item.id);
  }

  function handleEdit(item: DecryptedVaultItem) {
    setSelectedItem(item);
    setDialogOpen(true);
  }

  function handleCreate() {
    setSelectedItem(null);
    setDialogOpen(true);
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex items-center justify-between border-b px-4 py-3">
        <div>
          <h1 className="font-semibold text-lg">{viewTitle(view)}</h1>
          <p className="text-muted-foreground text-sm">
            {filteredItems.length} {filteredItems.length === 1 ? "item" : "items"}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Select value={sort} onValueChange={handleSortChange}>
            <SelectTrigger className="w-44" size="sm">
              <IconSortAscending className="size-4" />
              <SelectValue placeholder="Sort by" />
            </SelectTrigger>
            <SelectPopup>
              {sortOptions.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectPopup>
          </Select>
          <Button size="sm" onClick={handleCreate}>
            New item
          </Button>
        </div>
      </div>

      <ScrollArea className="flex-1 px-4 py-4">
        {isLoading && (
          <div className="flex flex-col gap-3">
            <Skeleton className="h-16 w-full" />
            <Skeleton className="h-16 w-full" />
            <Skeleton className="h-16 w-full" />
          </div>
        )}

        {!isLoading && filteredItems.length === 0 && (
          <EmptyState
            icon={
              view === "trash" ? (
                <IconTrash className="size-8" />
              ) : (
                <IconSearch className="size-8" />
              )
            }
            title={view === "trash" ? "Trash is empty" : "No items found"}
            description={
              view === "trash"
                ? "Items you move to trash will appear here."
                : search
                  ? "Try a different search term."
                  : "Add your first vault item to get started."
            }
            action={
              view !== "trash" ? (
                <Button size="sm" onClick={handleCreate}>
                  <IconHeart className="size-4" />
                  Add item
                </Button>
              ) : undefined
            }
          />
        )}

        <div className="flex flex-col gap-3">
          {filteredItems.map((item) => (
            <VaultItemRow
              key={item.id}
              item={item}
              onSelect={handleEdit}
              onToggleFavorite={handleToggleFavorite}
              onEdit={handleEdit}
              onTrash={handleTrash}
              onRestore={view === "trash" ? handleRestore : undefined}
              onPurge={view === "trash" ? handlePurge : undefined}
            />
          ))}
        </div>
      </ScrollArea>

      <VaultItemDialog item={selectedItem} open={dialogOpen} onOpenChange={setDialogOpen} />
    </div>
  );
}
