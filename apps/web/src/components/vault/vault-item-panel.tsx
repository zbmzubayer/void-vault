"use client";

import { useEffect, useMemo, useState } from "react";

import { IconArrowLeft, IconKey, IconNote, IconTriangleSquareCircle } from "@tabler/icons-react";

import { useCreateVaultItem, useFolders, useUpdateVaultItem } from "@/hooks/use-vault";
import type {
  DecryptedVaultItem,
  LoginPayload,
  NotePayload,
  VaultItemType,
} from "@/types/vault.types";
import type { LoginItemDto, NoteItemDto } from "@/validations/vault.dto";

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

import {
  LoginItemForm,
  loginFormValuesToPayload,
  loginPayloadToFormValues,
} from "./login-item-form";
import { NoteItemForm, noteFormValuesToPayload, notePayloadToFormValues } from "./note-item-form";
import { VaultItemDetail } from "./vault-item-detail";

const typeOptions: { value: VaultItemType; label: string; icon: React.ReactNode }[] = [
  { value: "LOGIN", label: "Login", icon: <IconKey className="size-4" /> },
  { value: "NOTE", label: "Note", icon: <IconNote className="size-4" /> },
];

interface VaultItemPanelProps {
  item: DecryptedVaultItem | null;
  newType: VaultItemType | null;
  isEditing: boolean;
  itemFolderName?: string;
  onNavigate: (action: () => void) => void;
  onApplyParams: (mutate: (params: URLSearchParams) => void) => void;
  onDirtyChange: (dirty: boolean) => void;
  onItemCreated: (item: DecryptedVaultItem) => void;
  onClearSelection: () => void;
}

export function VaultItemPanel({
  item,
  newType,
  isEditing,
  itemFolderName,
  onNavigate,
  onApplyParams,
  onDirtyChange,
  onItemCreated,
  onClearSelection,
}: VaultItemPanelProps) {
  const isCreating = newType !== null;
  const itemType = isCreating ? newType : item?.type;

  const { data: folders } = useFolders();
  const createItem = useCreateVaultItem();
  const updateItem = useUpdateVaultItem();

  const [folderId, setFolderId] = useState<string | null>(item?.folderId ?? null);
  const isPending = createItem.isPending || updateItem.isPending;

  const loginDefaults = useMemo<LoginItemDto | undefined>(() => {
    if (isCreating || item?.type !== "LOGIN") return undefined;
    return {
      ...loginPayloadToFormValues(item.payload as LoginPayload),
      title: item.title,
    };
  }, [isCreating, item]);

  const noteDefaults = useMemo<NoteItemDto | undefined>(() => {
    if (isCreating || item?.type !== "NOTE") return undefined;
    return {
      ...notePayloadToFormValues(item.payload as NotePayload),
      title: item.title,
    };
  }, [isCreating, item]);

  function handleTypeChange(value: unknown) {
    const type = value as VaultItemType;
    onNavigate(() => onApplyParams((params) => params.set("new", type.toLowerCase())));
  }

  function handleCancel() {
    onNavigate(() =>
      onApplyParams((params) => {
        if (isCreating) {
          params.delete("new");
        } else {
          params.delete("mode");
        }
      })
    );
  }

  function handleEdit() {
    onApplyParams((params) => params.set("mode", "edit"));
  }

  // Escape cancels the form (dirty-guarded via onNavigate). Re-registered every
  // render so the handler always sees the latest param state.
  useEffect(() => {
    if (!isCreating && !isEditing) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      event.preventDefault();
      handleCancel();
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  });

  async function handleLoginSubmit(values: LoginItemDto) {
    const payload = loginFormValuesToPayload(values);

    if (isCreating) {
      const created = await createItem.mutateAsync({
        type: "LOGIN",
        title: values.title,
        payload,
        folderId,
      });
      onItemCreated(created);
      onApplyParams((params) => {
        params.set("item", created.id);
        params.delete("new");
        params.delete("mode");
      });
      return;
    }

    if (!item) return;
    await updateItem.mutateAsync({
      id: item.id,
      input: {
        type: item.type,
        title: values.title,
        payload,
        isFavorite: item.isFavorite,
        folderId,
      },
    });
    onApplyParams((params) => {
      params.delete("mode");
    });
  }

  async function handleNoteSubmit(values: NoteItemDto) {
    const payload = noteFormValuesToPayload(values);

    if (isCreating) {
      const created = await createItem.mutateAsync({
        type: "NOTE",
        title: values.title,
        payload,
        folderId,
      });
      onItemCreated(created);
      onApplyParams((params) => {
        params.set("item", created.id);
        params.delete("new");
        params.delete("mode");
      });
      return;
    }

    if (!item) return;
    await updateItem.mutateAsync({
      id: item.id,
      input: {
        type: item.type,
        title: values.title,
        payload,
        isFavorite: item.isFavorite,
        folderId,
      },
    });
    onApplyParams((params) => {
      params.delete("mode");
    });
  }

  const showForm = isCreating || (isEditing && Boolean(item));

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="border-b px-2 py-1.5 lg:hidden">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => onNavigate(onClearSelection)}
        >
          <IconArrowLeft />
          All items
        </Button>
      </div>

      {showForm ? (
        <ScrollArea className="flex-1">
          <div className="flex flex-col gap-4 p-4 sm:p-6">
            <h2 className="font-semibold text-lg">{isCreating ? "New item" : "Edit item"}</h2>

            <div className="flex flex-col gap-4 sm:flex-row">
              <Select value={itemType} onValueChange={handleTypeChange} disabled={!isCreating}>
                <SelectTrigger className="w-full sm:w-40">
                  <SelectValue placeholder="Type" />
                </SelectTrigger>
                <SelectPopup>
                  {typeOptions.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      <span className="flex items-center gap-2">
                        {option.icon}
                        {option.label}
                      </span>
                    </SelectItem>
                  ))}
                </SelectPopup>
              </Select>

              <Select
                value={folderId ?? "none"}
                onValueChange={(value) => setFolderId(value === "none" ? null : (value as string))}
              >
                <SelectTrigger className="w-full sm:flex-1">
                  <SelectValue placeholder="No folder" />
                </SelectTrigger>
                <SelectPopup>
                  <SelectItem value="none">No folder</SelectItem>
                  {folders?.map((folder) => (
                    <SelectItem key={folder.id} value={folder.id}>
                      {folder.name}
                    </SelectItem>
                  ))}
                </SelectPopup>
              </Select>
            </div>

            {itemType === "LOGIN" && (
              <LoginItemForm
                key={isCreating ? "new-login" : "edit"}
                defaultValues={loginDefaults}
                isSubmitting={isPending}
                onSubmit={handleLoginSubmit}
                onCancel={handleCancel}
                onDirtyChange={onDirtyChange}
              />
            )}

            {itemType === "NOTE" && (
              <NoteItemForm
                key={isCreating ? "new-note" : "edit"}
                defaultValues={noteDefaults}
                isSubmitting={isPending}
                onSubmit={handleNoteSubmit}
                onCancel={handleCancel}
                onDirtyChange={onDirtyChange}
              />
            )}
          </div>
        </ScrollArea>
      ) : item ? (
        <VaultItemDetail
          item={item}
          folderName={itemFolderName}
          onEdit={handleEdit}
          onClose={() => onNavigate(onClearSelection)}
        />
      ) : (
        <div className="flex flex-1 items-center justify-center p-4">
          <EmptyState
            icon={<IconTriangleSquareCircle className="size-8" />}
            title="Select an item or create a new one"
          />
        </div>
      )}
    </div>
  );
}
