"use client";

import { IconCreditCard, IconIdBadge2, IconKey, IconNote, IconPlus } from "@tabler/icons-react";

import { cn } from "@/lib/cn";
import type { VaultItemType } from "@/types/vault.types";

import { buttonVariants } from "@/components/ui/button";
import { Menu, MenuItem, MenuPopup, MenuTrigger } from "@/components/ui/menu";

interface ItemTypeOption {
  value: VaultItemType;
  label: string;
  color: string;
  icon: React.ReactNode;
}

export const itemTypeOptions: ItemTypeOption[] = [
  {
    value: "LOGIN",
    label: "Login",
    color: "bg-vault-login/20",
    icon: <IconKey className="size-4 text-vault-login" />,
  },
  {
    value: "CARD",
    label: "Card",
    color: "bg-vault-card/20",
    icon: <IconCreditCard className="size-4 text-vault-card" />,
  },
  {
    value: "IDENTITY",
    label: "Identity",
    color: "bg-vault-identity/20",
    icon: <IconIdBadge2 className="size-4 text-vault-identity" />,
  },
  {
    value: "NOTE",
    label: "Note",
    color: "bg-vault-note/20",
    icon: <IconNote className="size-4 text-vault-note" />,
  },
];

export function itemTypeLabel(type: VaultItemType): string {
  return itemTypeOptions.find((option) => option.value === type)?.label ?? type;
}

interface NewItemMenuProps {
  onSelect: (type: VaultItemType) => void;
  disabled?: boolean;
  size?: "sm" | "default";
  className?: string;
}

/** "New item" trigger that opens a menu of vault item types. */
export function NewItemMenu({ onSelect, disabled, size = "default", className }: NewItemMenuProps) {
  return (
    <Menu>
      <MenuTrigger
        aria-label="New item"
        disabled={disabled}
        className={cn(buttonVariants({ size }), className)}
      >
        <IconPlus className="size-4" />
        New item
      </MenuTrigger>
      <MenuPopup positionerProps={{ align: "end" }}>
        {itemTypeOptions.map((option) => (
          <MenuItem key={option.value} className="min-h-8" onClick={() => onSelect(option.value)}>
            <span
              className={cn(
                "inline-flex size-7 items-center justify-center rounded-full",
                option.color
              )}
            >
              {option.icon}
            </span>
            <span>{option.label}</span>
          </MenuItem>
        ))}
      </MenuPopup>
    </Menu>
  );
}
