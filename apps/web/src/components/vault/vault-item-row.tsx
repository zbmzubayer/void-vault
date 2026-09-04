"use client";

import { memo } from "react";

import {
  IconCreditCard,
  IconHeart,
  IconHeartFilled,
  IconIdBadge,
  IconKey,
  IconMenu,
  IconNote,
} from "@tabler/icons-react";

import { cn } from "@/lib/cn";
import type {
  CardPayload,
  DecryptedVaultItem,
  IdentityPayload,
  LoginPayload,
} from "@/types/vault.types";

import { Button, buttonVariants } from "@/components/ui/button";
import { Menu, MenuItem, MenuPopup, MenuTrigger } from "@/components/ui/menu";

import { CopyButton } from "./copy-button";

interface VaultItemRowProps {
  item: DecryptedVaultItem;
  selected: boolean;
  onSelect: (id: string) => void;
  onToggleFavorite: (item: DecryptedVaultItem) => void;
  onTrash: (item: DecryptedVaultItem) => void;
  onRestore?: (item: DecryptedVaultItem) => void;
  onPurge?: (item: DecryptedVaultItem) => void;
}

function ItemIcon({ type }: { type: DecryptedVaultItem["type"] }) {
  switch (type) {
    case "LOGIN":
      return <IconKey className="size-5 text-primary" />;
    case "CARD":
      return <IconCreditCard className="size-5 text-warning" />;
    case "IDENTITY":
      return <IconIdBadge className="size-5 text-info" />;
    case "NOTE":
      return <IconNote className="size-5 text-info" />;
    default:
      return <IconKey className="size-5 text-muted-foreground" />;
  }
}

function ItemSubtitle({ item }: { item: DecryptedVaultItem }) {
  if (item.type === "LOGIN") {
    const { email, username, url } = item.payload as {
      email?: string;
      username?: string;
      url?: string;
    };
    return (
      <p className="truncate text-muted-foreground text-sm">
        {username || email || ""}
        {url ? ` • ${url}` : ""}
      </p>
    );
  }
  if (item.type === "CARD") {
    const { name, number } = item.payload as { name?: string; number?: string };
    const last4 = number?.replace(/\s/g, "").slice(-4);
    return (
      <p className="truncate text-muted-foreground text-sm">
        {name || ""}
        {last4 ? ` •••• ${last4}` : ""}
      </p>
    );
  }
  if (item.type === "IDENTITY") {
    const { company, fullName } = item.payload as { company?: string; fullName?: string };
    return (
      <p className="truncate text-muted-foreground text-sm">
        {fullName || ""}
        {company ? ` • ${company}` : ""}
      </p>
    );
  }
  if (item.type === "NOTE") {
    const { text } = item.payload as { text?: string };
    return <p className="truncate text-muted-foreground text-sm">{text ?? ""}</p>;
  }
  return null;
}

export const VaultItemRow = memo(function VaultItemRow({
  item,
  selected,
  onSelect,
  onToggleFavorite,
  onTrash,
  onRestore,
  onPurge,
}: VaultItemRowProps) {
  const isLogin = item.type === "LOGIN";
  const username = isLogin ? ((item.payload as LoginPayload).username ?? "") : "";
  const email = isLogin ? ((item.payload as LoginPayload).email ?? "") : "";
  const password = isLogin ? ((item.payload as LoginPayload).password ?? "") : "";
  const identity = username || email;
  const cardNumber = item.type === "CARD" ? ((item.payload as CardPayload).number ?? "") : "";
  const identityEmail =
    item.type === "IDENTITY" ? ((item.payload as IdentityPayload).email ?? "") : "";

  return (
    <div
      role="button"
      tabIndex={0}
      data-item-id={item.id}
      aria-current={selected ? "true" : undefined}
      onClick={() => onSelect(item.id)}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          onSelect(item.id);
        }
      }}
      className={cn(
        "group flex items-center gap-3 rounded-xl border p-3 transition-colors",
        selected
          ? "border-primary/50 bg-accent/40"
          : "bg-card hover:border-primary/30 hover:bg-accent/30"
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
        {isLogin && identity && (
          <CopyButton
            value={identity}
            label={username ? "Username copied" : "Email copied"}
            size="icon-sm"
          />
        )}
        {isLogin && password && (
          <CopyButton value={password} label="Password copied" size="icon-sm" />
        )}
        {item.type === "CARD" && cardNumber && (
          <CopyButton value={cardNumber} label="Card number copied" size="icon-sm" />
        )}
        {item.type === "IDENTITY" && identityEmail && (
          <CopyButton value={identityEmail} label="Email copied" size="icon-sm" />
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
});
