"use client";

import { IconHeart, IconHeartFilled, IconKey, IconMenu, IconNote } from "@tabler/icons-react";

import { cn } from "@/lib/cn";
import type { DecryptedVaultItem } from "@/types/vault.types";

import { Button, buttonVariants } from "@/components/ui/button";
import { Menu, MenuItem, MenuPopup, MenuTrigger } from "@/components/ui/menu";

import { CopyButton } from "./copy-button";

interface VaultItemRowProps {
  item: DecryptedVaultItem;
  onSelect: (item: DecryptedVaultItem) => void;
  onToggleFavorite: (item: DecryptedVaultItem) => void;
  onEdit: (item: DecryptedVaultItem) => void;
  onTrash: (item: DecryptedVaultItem) => void;
  onRestore?: (item: DecryptedVaultItem) => void;
  onPurge?: (item: DecryptedVaultItem) => void;
}

function ItemIcon({ type }: { type: DecryptedVaultItem["type"] }) {
  switch (type) {
    case "LOGIN":
      return <IconKey className="size-5 text-primary" />;
    case "NOTE":
      return <IconNote className="size-5 text-info" />;
    default:
      return <IconKey className="size-5 text-muted-foreground" />;
  }
}

function ItemSubtitle({ item }: { item: DecryptedVaultItem }) {
  if (item.type === "LOGIN") {
    const { username, url } = item.payload as { username: string; url?: string };
    return (
      <p className="truncate text-muted-foreground text-sm">
        {username}
        {url ? ` • ${url}` : ""}
      </p>
    );
  }
  if (item.type === "NOTE") {
    const { text } = item.payload as { text: string };
    return <p className="truncate text-muted-foreground text-sm">{text}</p>;
  }
  return null;
}

export function VaultItemRow({
  item,
  onSelect,
  onToggleFavorite,
  onEdit,
  onTrash,
  onRestore,
  onPurge,
}: VaultItemRowProps) {
  const isLogin = item.type === "LOGIN";
  const username = isLogin ? (item.payload as { username: string }).username : "";

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => onSelect(item)}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          onSelect(item);
        }
      }}
      className={cn(
        "group flex items-center gap-3 rounded-xl border bg-card p-3 transition-colors hover:border-primary/30 hover:bg-accent/30"
      )}
    >
      <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-muted">
        <ItemIcon type={item.type} />
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <h3 className="truncate font-medium">{item.title}</h3>
          {item.isFavorite && <IconHeartFilled className="size-3.5 text-warning" />}
        </div>
        <ItemSubtitle item={item} />
      </div>

      <div className="flex items-center gap-1 opacity-0 transition-opacity focus-within:opacity-100 group-hover:opacity-100">
        {isLogin && username && (
          <CopyButton value={username} label="Username copied" size="icon-sm" />
        )}
        {isLogin && (
          <CopyButton
            value={(item.payload as { password: string }).password}
            label="Password copied"
            size="icon-sm"
          />
        )}

        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          onClick={(event) => {
            event.stopPropagation();
            onToggleFavorite(item);
          }}
          aria-label={item.isFavorite ? "Remove from favorites" : "Add to favorites"}
        >
          {item.isFavorite ? (
            <IconHeartFilled className="size-4 text-warning" />
          ) : (
            <IconHeart className="size-4" />
          )}
        </Button>

        <Menu>
          <MenuTrigger
            className={cn(buttonVariants({ variant: "ghost", size: "icon-sm" }))}
            aria-label="More options"
            onClick={(event) => event.stopPropagation()}
          >
            <IconMenu className="size-4" />
          </MenuTrigger>
          <MenuPopup positionerProps={{ align: "end" }}>
            <MenuItem
              onClick={(event) => {
                event.stopPropagation();
                onEdit(item);
              }}
            >
              Edit
            </MenuItem>
            {onRestore && (
              <MenuItem
                onClick={(event) => {
                  event.stopPropagation();
                  onRestore(item);
                }}
              >
                Restore
              </MenuItem>
            )}
            {onPurge ? (
              <MenuItem
                variant="danger"
                onClick={(event) => {
                  event.stopPropagation();
                  onPurge(item);
                }}
              >
                Delete forever
              </MenuItem>
            ) : (
              <MenuItem
                variant="danger"
                onClick={(event) => {
                  event.stopPropagation();
                  onTrash(item);
                }}
              >
                Move to trash
              </MenuItem>
            )}
          </MenuPopup>
        </Menu>
      </div>
    </div>
  );
}
