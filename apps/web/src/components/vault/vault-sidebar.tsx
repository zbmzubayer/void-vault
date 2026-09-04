"use client";

import { useRouter, useSearchParams } from "next/navigation";

import {
  IconDice,
  IconFolder,
  IconHeart,
  IconPlus,
  IconTrash,
  IconTriangleSquareCircle,
} from "@tabler/icons-react";

import { useFolders } from "@/hooks/use-vault";
import { cn } from "@/lib/cn";
import type { VaultView } from "@/types/vault.types";

import { GeneratorDialog } from "@/components/generator/generator-dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";

import { FolderDialog } from "./folder-dialog";
import { UserMenu } from "./user-menu";

interface NavItem {
  label: string;
  view: VaultView;
  icon: React.ReactNode;
}

const topNav: NavItem[] = [
  { label: "All items", view: "all", icon: <IconTriangleSquareCircle className="size-4" /> },
  { label: "Favorites", view: "favorites", icon: <IconHeart className="size-4" /> },
  { label: "Trash", view: "trash", icon: <IconTrash className="size-4" /> },
];

function ViewLink({ item }: { item: NavItem }) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const currentView = (searchParams.get("view") ?? "all") as VaultView;
  const isActive = currentView === item.view;

  function handleClick() {
    const params = new URLSearchParams(searchParams);
    params.set("view", item.view);
    params.delete("folder");
    params.delete("item");
    params.delete("mode");
    params.delete("new");
    router.replace(`/vault?${params.toString()}`, { scroll: false });
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      className={cn(
        "flex w-full items-center gap-2 rounded-lg px-3 py-2 font-medium text-sm transition-colors",
        isActive
          ? "bg-accent text-accent-foreground"
          : "text-muted-foreground hover:bg-accent/50 hover:text-foreground"
      )}
    >
      {item.icon}
      {item.label}
    </button>
  );
}

function FolderLink({ folder }: { folder: { id: string; name: string } }) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const currentFolder = searchParams.get("folder");
  const isActive = currentFolder === folder.id;

  function handleClick() {
    const params = new URLSearchParams(searchParams);
    params.set("folder", folder.id);
    params.delete("view");
    params.delete("item");
    params.delete("mode");
    params.delete("new");
    router.replace(`/vault?${params.toString()}`, { scroll: false });
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      className={cn(
        "flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm transition-colors",
        isActive
          ? "bg-accent text-accent-foreground"
          : "text-muted-foreground hover:bg-accent/50 hover:text-foreground"
      )}
    >
      <IconFolder className="size-4 shrink-0" />
      <span className="truncate">{folder.name}</span>
    </button>
  );
}

export function VaultSidebar() {
  const { data: folders, isLoading } = useFolders();

  return (
    <aside className="flex w-72 flex-col border-r bg-sidebar">
      <div className="flex items-center gap-2 border-b px-4 py-3">
        <div className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
          <IconTriangleSquareCircle className="size-5" />
        </div>
        <span className="font-semibold tracking-tight">Void Vault</span>
      </div>

      <ScrollArea className="flex-1 px-3 py-3">
        <nav className="flex flex-col gap-1">
          {topNav.map((item) => (
            <ViewLink key={item.view} item={item} />
          ))}
        </nav>

        <Separator className="my-3" />

        <div className="mb-2 flex items-center justify-between px-3">
          <span className="font-medium text-muted-foreground text-xs uppercase tracking-wider">
            Folders
          </span>
          <FolderDialog>
            <IconPlus className="size-3.5" />
          </FolderDialog>
        </div>

        <nav className="flex flex-col gap-1">
          {isLoading && (
            <>
              <Skeleton className="h-8 w-full" />
              <Skeleton className="h-8 w-full" />
            </>
          )}
          {folders?.map((folder) => (
            <FolderLink key={folder.id} folder={folder} />
          ))}
          {!isLoading && folders?.length === 0 && (
            <p className="px-3 py-2 text-muted-foreground text-xs">No folders yet</p>
          )}
        </nav>
      </ScrollArea>

      <div className="flex flex-col gap-1 border-t p-2">
        <GeneratorDialog triggerClassName="flex w-full items-center gap-2 rounded-lg px-3 py-2 font-medium text-sm text-muted-foreground transition-colors hover:bg-accent/50 hover:text-foreground">
          <IconDice className="size-4" />
          Password generator
        </GeneratorDialog>
        <UserMenu />
      </div>
    </aside>
  );
}
