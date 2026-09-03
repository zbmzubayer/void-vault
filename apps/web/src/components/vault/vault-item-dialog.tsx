"use client";

import { useEffect, useMemo, useState } from "react";

import { IconKey, IconNote, IconTrash } from "@tabler/icons-react";

import {
  useCreateVaultItem,
  useFolders,
  usePurgeVaultItem,
  useRestoreVaultItem,
  useTrashVaultItem,
  useUpdateVaultItem,
} from "@/hooks/use-vault";
import type { DecryptedVaultItem, VaultItemInput, VaultItemType } from "@/types/vault.types";
import type { LoginItemDto, NoteItemDto } from "@/validations/vault.dto";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogPopup,
  DialogTitle,
} from "@/components/ui/dialog";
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

interface VaultItemDialogProps {
  item: DecryptedVaultItem | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const typeOptions: { value: VaultItemType; label: string; icon: React.ReactNode }[] = [
  { value: "LOGIN", label: "Login", icon: <IconKey className="size-4" /> },
  { value: "NOTE", label: "Note", icon: <IconNote className="size-4" /> },
];

export function VaultItemDialog({ item, open, onOpenChange }: VaultItemDialogProps) {
  const isEditing = Boolean(item);
  const [type, setType] = useState<VaultItemType>(item?.type ?? "LOGIN");
  const [folderId, setFolderId] = useState<string | null>(item?.folderId ?? null);

  const { data: folders } = useFolders();
  const createItem = useCreateVaultItem();
  const updateItem = useUpdateVaultItem();
  const trashItem = useTrashVaultItem();
  const restoreItem = useRestoreVaultItem();
  const purgeItem = usePurgeVaultItem();

  useEffect(() => {
    if (open) {
      setType(item?.type ?? "LOGIN");
      setFolderId(item?.folderId ?? null);
    }
  }, [open, item]);

  const isPending = createItem.isPending || updateItem.isPending;

  function buildInput(values: Omit<VaultItemInput, "type" | "folderId">): VaultItemInput {
    return {
      type,
      folderId,
      ...values,
    };
  }

  async function handleLoginSubmit(values: LoginItemDto) {
    const input = buildInput({
      title: values.title,
      payload: loginFormValuesToPayload(values),
    });

    if (item) {
      await updateItem.mutateAsync({ id: item.id, input });
    } else {
      await createItem.mutateAsync(input);
    }
    onOpenChange(false);
  }

  async function handleNoteSubmit(values: NoteItemDto) {
    const input = buildInput({
      title: values.title,
      payload: noteFormValuesToPayload(values),
    });

    if (item) {
      await updateItem.mutateAsync({ id: item.id, input });
    } else {
      await createItem.mutateAsync(input);
    }
    onOpenChange(false);
  }

  const loginDefaults: LoginItemDto | undefined = useMemo(() => {
    if (item?.type !== "LOGIN") return undefined;
    return {
      ...loginPayloadToFormValues(
        item.payload as { username: string; password: string; url?: string; notes?: string }
      ),
      title: item.title,
    };
  }, [item]);

  const noteDefaults: NoteItemDto | undefined = useMemo(() => {
    if (item?.type !== "NOTE") return undefined;
    return {
      ...notePayloadToFormValues(item.payload as { text: string }),
      title: item.title,
    };
  }, [item]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogPopup>
        <DialogHeader>
          <DialogTitle>{isEditing ? item?.title : "New item"}</DialogTitle>
          <DialogDescription>
            {isEditing ? "Edit your vault item." : "Add a new item to your vault."}
          </DialogDescription>
        </DialogHeader>

        <div className="p-6">
          <div className="mb-4 flex flex-col gap-4 sm:flex-row">
            <Select
              value={type}
              onValueChange={(value) => setType(value as VaultItemType)}
              disabled={isEditing}
            >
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

          {type === "LOGIN" && (
            <LoginItemForm
              key={item?.id ?? "new-login"}
              defaultValues={loginDefaults}
              onSubmit={handleLoginSubmit}
              onCancel={() => onOpenChange(false)}
              isSubmitting={isPending}
            />
          )}

          {type === "NOTE" && (
            <NoteItemForm
              key={item?.id ?? "new-note"}
              defaultValues={noteDefaults}
              onSubmit={handleNoteSubmit}
              onCancel={() => onOpenChange(false)}
              isSubmitting={isPending}
            />
          )}
        </div>

        {item && (
          <DialogFooter variant="muted">
            {item.isTrash ? (
              <>
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => {
                    restoreItem.mutate(item.id);
                    onOpenChange(false);
                  }}
                  disabled={restoreItem.isPending}
                >
                  Restore
                </Button>
                <Button
                  type="button"
                  variant="danger"
                  onClick={() => {
                    purgeItem.mutate(item.id);
                    onOpenChange(false);
                  }}
                  disabled={purgeItem.isPending}
                >
                  <IconTrash className="size-4" />
                  Delete forever
                </Button>
              </>
            ) : (
              <Button
                type="button"
                variant="danger-soft"
                onClick={() => {
                  trashItem.mutate(item.id);
                  onOpenChange(false);
                }}
                disabled={trashItem.isPending}
              >
                <IconTrash className="size-4" />
                Move to trash
              </Button>
            )}
          </DialogFooter>
        )}
      </DialogPopup>
    </Dialog>
  );
}
