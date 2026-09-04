"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { useFolders, useTrashItems, useVaultItems } from "@/hooks/use-vault";
import { cn } from "@/lib/cn";
import type {
  CardPayload,
  DecryptedVaultItem,
  IdentityPayload,
  LoginPayload,
  VaultItemType,
  VaultSort,
  VaultView,
} from "@/types/vault.types";

import {
  AlertDialog,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogPopup,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";

import { useSetVaultHeaderData } from "./vault-header-context";
import { VaultItemList } from "./vault-item-list";
import { VaultItemPanel } from "./vault-item-panel";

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

/** Maps the `?new=` search param value to its vault item type. */
const NEW_TYPE_PARAMS: Record<string, VaultItemType> = {
  login: "LOGIN",
  card: "CARD",
  identity: "IDENTITY",
  note: "NOTE",
};

export function VaultWorkspace() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const view = (searchParams.get("view") ?? "all") as VaultView;
  const folderId = searchParams.get("folder");
  const search = searchParams.get("search") ?? "";
  const sort = (searchParams.get("sort") ?? "updatedDesc") as VaultSort;
  const itemId = searchParams.get("item");
  const mode = searchParams.get("mode");
  const newParam = searchParams.get("new");

  const { data: activeItems, isLoading: activeItemsLoading } = useVaultItems({
    enabled: view !== "trash",
  });
  const { data: trashItems, isLoading: trashItemsLoading } = useTrashItems({
    enabled: view === "trash",
  });
  const { data: folders } = useFolders();

  const items = view === "trash" ? trashItems : activeItems;
  const isLoading = view === "trash" ? trashItemsLoading : activeItemsLoading;

  // Filtering/sorting lives here so both the header (count/title) and the list
  // pane share one source of truth.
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
          if (payload.email?.toLowerCase().includes(query)) return true;
          if (payload.username?.toLowerCase().includes(query)) return true;
          if (payload.url?.toLowerCase().includes(query)) return true;
        }
        if (item.type === "CARD") {
          const payload = item.payload as CardPayload;
          if (payload.name?.toLowerCase().includes(query)) return true;
          if (payload.number?.replace(/\s/g, "").includes(query.replace(/\s/g, ""))) {
            return true;
          }
        }
        if (item.type === "IDENTITY") {
          const payload = item.payload as IdentityPayload;
          if (payload.fullName?.toLowerCase().includes(query)) return true;
          if (payload.email?.toLowerCase().includes(query)) return true;
          if (payload.company?.toLowerCase().includes(query)) return true;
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

  // Bridges the gap between "create succeeded" and "items refetch landed":
  // `?item=<newId>` is set as soon as the mutation resolves, while the
  // ["vault","items"] cache still lacks the new item until the invalidation
  // refetch (network round-trip + full-vault decrypt) completes. Without this,
  // the strip effect below would see `items && !selectedItem` in that window
  // and clear the param, flashing the panel closed on every create.
  const [createdItem, setCreatedItem] = useState<DecryptedVaultItem | null>(null);

  const selectedItem = useMemo(() => {
    if (!itemId) return undefined;
    return (
      items?.find((item) => item.id === itemId) ??
      (createdItem?.id === itemId ? createdItem : undefined)
    );
  }, [items, itemId, createdItem]);

  const listFolderName = folderId ? folders?.find((f) => f.id === folderId)?.name : undefined;
  const itemFolderName = selectedItem?.folderId
    ? folders?.find((f) => f.id === selectedItem.folderId)?.name
    : undefined;

  // Strip selection params that no longer resolve to panel content so deep
  // links always land on something renderable.
  useEffect(() => {
    const invalidItem = Boolean(itemId && items && !selectedItem);
    const strayMode = !itemId && mode !== null;
    const invalidNew = newParam !== null && !(newParam in NEW_TYPE_PARAMS);
    if (!invalidItem && !strayMode && !invalidNew) return;

    const params = new URLSearchParams(searchParams);
    if (invalidItem || strayMode) {
      params.delete("item");
      params.delete("mode");
    }
    if (invalidNew) params.delete("new");
    const query = params.toString();
    router.replace(query ? `/vault?${query}` : "/vault", { scroll: false });
  }, [itemId, items, selectedItem, mode, newParam, searchParams, router]);

  // Param transitions. `applyParams` always reads the latest params so deferred
  // (dirty-guarded) transitions don't replay stale state.
  const searchParamsRef = useRef(searchParams);
  searchParamsRef.current = searchParams;

  const applyParams = useCallback(
    (mutate: (params: URLSearchParams) => void) => {
      const params = new URLSearchParams(searchParamsRef.current);
      mutate(params);
      const query = params.toString();
      router.replace(query ? `/vault?${query}` : "/vault", { scroll: false });
    },
    [router]
  );

  const dirtyRef = useRef(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const pendingNavRef = useRef<(() => void) | null>(null);

  const requestNav = useCallback((action: () => void) => {
    if (dirtyRef.current) {
      pendingNavRef.current = action;
      setConfirmOpen(true);
      return;
    }
    action();
  }, []);

  function handleConfirmOpenChange(open: boolean) {
    setConfirmOpen(open);
    if (!open) pendingNavRef.current = null;
  }

  function handleDiscard() {
    const action = pendingNavRef.current;
    pendingNavRef.current = null;
    setConfirmOpen(false);
    action?.();
  }

  const handleSelectItem = useCallback(
    (id: string) => {
      requestNav(() =>
        applyParams((params) => {
          params.set("item", id);
          params.delete("mode");
          params.delete("new");
        })
      );
    },
    [requestNav, applyParams]
  );

  const handleCreateItem = useCallback(
    (type: VaultItemType) => {
      requestNav(() =>
        applyParams((params) => {
          params.set("new", type.toLowerCase());
          params.delete("item");
          params.delete("mode");
        })
      );
    },
    [requestNav, applyParams]
  );

  function handleClearSelection() {
    requestNav(() =>
      applyParams((params) => {
        params.delete("item");
        params.delete("mode");
        params.delete("new");
      })
    );
  }

  // The header lives in AppShell (persists across page navigations); push its
  // data up whenever the title or count changes. `handleCreateItem` is stable,
  // so this effect only re-runs on real data changes.
  const setHeaderData = useSetVaultHeaderData();
  const headerTitle = viewTitle(view, listFolderName);
  const headerCount = filteredItems.length;

  useEffect(() => {
    setHeaderData({ title: headerTitle, count: headerCount, onCreateItem: handleCreateItem });
  }, [setHeaderData, headerTitle, headerCount, handleCreateItem]);

  const newType: VaultItemType | null = newParam ? (NEW_TYPE_PARAMS[newParam] ?? null) : null;
  const panelActive = Boolean(newType ?? selectedItem);
  const isEditing = mode === "edit" && Boolean(selectedItem) && !selectedItem?.isTrash;

  // "/" focuses the vault search from anywhere in the view, unless focus is
  // already in a form control (mirrors the detail view's "e" handler).
  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key !== "/" || event.metaKey || event.ctrlKey || event.altKey) return;
      const target = event.target;
      if (
        target instanceof HTMLElement &&
        (["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName) || target.isContentEditable)
      ) {
        return;
      }
      event.preventDefault();
      document.getElementById("vault-search")?.focus();
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const asideRef = useRef<HTMLElement | null>(null);
  const sectionRef = useRef<HTMLElement | null>(null);
  const panelActiveTransitionRef = useRef(panelActive);
  const lastSelectedIdRef = useRef<string | null>(null);
  // Set by arrow-key selection so the panel doesn't steal focus on the
  // transition when the keyboard "cursor" is already in the list.
  const keyboardNavRef = useRef(false);

  // Focus transitions: move focus into the panel when it opens and return it
  // to the closed item's row (or the list) when it closes. Only runs on
  // transitions, so param changes that leave the panel state untouched (e.g.
  // search typing) never touch focus.
  useEffect(() => {
    if (selectedItem) lastSelectedIdRef.current = selectedItem.id;

    const becameActive = panelActive && !panelActiveTransitionRef.current;
    const becameInactive = !panelActive && panelActiveTransitionRef.current;
    panelActiveTransitionRef.current = panelActive;

    const fromKeyboard = keyboardNavRef.current;
    keyboardNavRef.current = false;

    if (becameActive) {
      if (fromKeyboard) return;
      asideRef.current?.focus();
    } else if (becameInactive) {
      const row = lastSelectedIdRef.current
        ? document.querySelector<HTMLElement>(
            `[data-item-id="${CSS.escape(lastSelectedIdRef.current)}"]`
          )
        : null;
      (row ?? sectionRef.current)?.focus();
    }
  }, [panelActive, selectedItem]);

  return (
    <div className="flex min-h-0 flex-1">
      <section
        ref={sectionRef}
        tabIndex={-1}
        className={cn(
          "min-w-0 flex-1 flex-col focus:outline-none",
          panelActive ? "hidden lg:flex" : "flex"
        )}
      >
        <VaultItemList
          items={filteredItems}
          isLoading={isLoading}
          view={view}
          hasSearch={search.trim().length > 0}
          selectedId={selectedItem?.id ?? null}
          onSelectItem={handleSelectItem}
          onCreateItem={handleCreateItem}
          onArrowKeyNav={() => {
            keyboardNavRef.current = true;
          }}
        />
      </section>

      <aside
        ref={asideRef}
        tabIndex={-1}
        className={cn(
          "shrink-0 flex-col border-l focus:outline-none",
          panelActive ? "flex flex-1 lg:w-lg lg:flex-none" : "hidden lg:flex lg:w-lg"
        )}
      >
        <VaultItemPanel
          key={selectedItem?.id ?? (newType ? "new" : "placeholder")}
          item={selectedItem ?? null}
          newType={newType}
          isEditing={isEditing}
          itemFolderName={itemFolderName}
          onNavigate={requestNav}
          onApplyParams={applyParams}
          onDirtyChange={(dirty) => {
            dirtyRef.current = dirty;
          }}
          onItemCreated={setCreatedItem}
          onClearSelection={handleClearSelection}
        />
      </aside>

      <AlertDialog open={confirmOpen} onOpenChange={handleConfirmOpenChange}>
        <AlertDialogPopup>
          <AlertDialogHeader>
            <AlertDialogTitle>Discard unsaved changes?</AlertDialogTitle>
            <AlertDialogDescription>
              Your changes will be lost if you leave without saving.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <Button type="button" variant="ghost" onClick={() => handleConfirmOpenChange(false)}>
              Cancel
            </Button>
            <Button type="button" variant="danger" onClick={handleDiscard}>
              Discard
            </Button>
          </AlertDialogFooter>
        </AlertDialogPopup>
      </AlertDialog>
    </div>
  );
}
