"use client";

import { IconLock, IconLogout, IconSettings, IconUser } from "@tabler/icons-react";

import { useCurrentUser, useLogout } from "@/hooks/use-auth";
import { cn } from "@/lib/cn";
import { useVaultKey } from "@/providers/vault-key-provider";

import { buttonVariants } from "@/components/ui/button";
import { Menu, MenuItem, MenuPopup, MenuTrigger } from "@/components/ui/menu";
import { Skeleton } from "@/components/ui/skeleton";

export function UserMenu() {
  const { data: user, isLoading } = useCurrentUser();
  const { lockVault } = useVaultKey();
  const logout = useLogout();

  if (isLoading) {
    return <Skeleton className="h-8 w-8 rounded-full" />;
  }

  return (
    <Menu>
      <MenuTrigger
        className={cn(buttonVariants({ variant: "ghost", size: "icon" }), "rounded-full")}
        aria-label="User menu"
      >
        <IconUser className="size-5" />
      </MenuTrigger>
      <MenuPopup positionerProps={{ align: "end" }}>
        <div className="px-3 py-2 text-sm">
          <p className="font-medium">{user?.name}</p>
          <p className="text-muted-foreground text-xs">{user?.email}</p>
        </div>
        <MenuItem onClick={() => lockVault()}>
          <IconLock className="size-4" />
          Lock vault
        </MenuItem>
        <MenuItem disabled>
          <IconSettings className="size-4" />
          Settings
        </MenuItem>
        <MenuItem onClick={() => logout.mutate()} variant="danger">
          <IconLogout className="size-4" />
          Log out
        </MenuItem>
      </MenuPopup>
    </Menu>
  );
}
