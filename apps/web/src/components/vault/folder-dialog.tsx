"use client";

import { useState } from "react";
import { Controller, useForm } from "react-hook-form";

import { zodResolver } from "@hookform/resolvers/zod";

import { useCreateFolder, useRenameFolder } from "@/hooks/use-vault";
import { cn } from "@/lib/cn";
import { type FolderDto, folderSchema } from "@/validations/vault.dto";

import { Button, buttonVariants } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogPopup,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";

interface FolderDialogProps {
  folder?: { id: string; name: string } | null;
  children: React.ReactNode;
}

export function FolderDialog({ folder, children }: FolderDialogProps) {
  const [open, setOpen] = useState(false);
  const createFolder = useCreateFolder();
  const renameFolder = useRenameFolder();
  const isEditing = Boolean(folder);

  const form = useForm<FolderDto>({
    resolver: zodResolver(folderSchema),
    defaultValues: { name: folder?.name ?? "" },
  });

  async function onSubmit(data: FolderDto) {
    if (folder) {
      await renameFolder.mutateAsync({ id: folder.id, name: data.name });
    } else {
      await createFolder.mutateAsync(data.name);
    }
    form.reset();
    setOpen(false);
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        className={cn(buttonVariants({ variant: "ghost", size: "icon-xs" }))}
        aria-label={isEditing ? "Rename folder" : "New folder"}
      >
        {children}
      </DialogTrigger>
      <DialogPopup>
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <DialogHeader>
            <DialogTitle>{isEditing ? "Rename folder" : "New folder"}</DialogTitle>
            <DialogDescription>
              {isEditing
                ? "Update the folder name."
                : "Create a folder to organize your vault items."}
            </DialogDescription>
          </DialogHeader>

          <div className="p-6">
            <Controller
              name="name"
              control={form.control}
              render={({ field, fieldState: { invalid, error } }) => (
                <Field name="name" invalid={invalid}>
                  <FieldLabel>Folder name</FieldLabel>
                  {error && <FieldError>{error.message}</FieldError>}
                  <Input {...field} placeholder="e.g. Work, Personal" autoFocus />
                </Field>
              )}
            />
          </div>

          <DialogFooter>
            <DialogClose
              type="button"
              className={cn(buttonVariants({ variant: "ghost" }))}
              onClick={() => setOpen(false)}
            >
              Cancel
            </DialogClose>
            <Button type="submit" disabled={form.formState.isSubmitting}>
              {isEditing ? "Save" : "Create folder"}
            </Button>
          </DialogFooter>
        </form>
      </DialogPopup>
    </Dialog>
  );
}
