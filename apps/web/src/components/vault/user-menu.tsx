"use client";

import { useTheme } from "next-themes";

import {
  IconDeviceDesktop,
  IconDotsVertical,
  IconLock,
  IconLogout,
  IconMoonStars,
  IconSettings,
  IconSun,
} from "@tabler/icons-react";

import { useCurrentUser, useLogout } from "@/hooks/use-auth";
import { cn } from "@/lib/cn";
import { useVaultKey } from "@/providers/vault-key-provider";

import { Button, buttonVariants } from "@/components/ui/button";
import {
  Menu,
  MenuGroup,
  MenuItem,
  MenuPopup,
  MenuSeparator,
  MenuTrigger,
} from "@/components/ui/menu";
import { Skeleton } from "@/components/ui/skeleton";

export function UserMenu() {
  const { data: user, isLoading } = useCurrentUser();
  const { lockVault } = useVaultKey();
  const logout = useLogout();

  if (isLoading) {
    return <Skeleton className="h-8 w-8 rounded-full" />;
  }

  const firstName = user?.name?.split(" ")[0] ?? "";

  return (
    <Menu>
      <MenuTrigger
        aria-label="User menu"
        className={cn(buttonVariants({ variant: "ghost" }), "h-auto w-full px-2 py-2")}
      >
        <span className="inline-flex size-10 items-center justify-center rounded-md bg-primary/30">
          {user?.name?.[0]}
        </span>
        <div className="flex flex-col items-start gap-1">
          <span className="truncate">{firstName}</span>
          <span className="truncate text-xs">{user?.email}</span>
        </div>
        <IconDotsVertical className="ml-auto" />
      </MenuTrigger>
      <MenuPopup positionerProps={{ side: "top" }}>
        <MenuGroup className="px-3 py-2 text-sm">
          <p className="font-medium">{user?.name}</p>
          <p className="text-muted-foreground text-xs">{user?.email}</p>
        </MenuGroup>
        <MenuTheme />
        <MenuSeparator className="-mx-1" />
        <MenuItem onClick={() => lockVault()}>
          <IconLock className="size-4" />
          Lock vault
        </MenuItem>
        <MenuItem disabled>
          <IconSettings className="size-4" />
          Settings
        </MenuItem>
        <MenuSeparator className="-mx-1" />
        <MenuItem variant="danger" disabled={logout.isPending} onClick={() => logout.mutate()}>
          <IconLogout className="size-4" />
          Log out
        </MenuItem>
      </MenuPopup>
    </Menu>
  );
}

function MenuTheme() {
  const { theme, setTheme } = useTheme();
  if (!theme) return null;

  return (
    <MenuGroup className="flex items-center justify-between gap-1 rounded-lg border p-0.5">
      <Button
        aria-label="Light theme"
        variant="ghost"
        size="icon-sm"
        onClick={() => setTheme("light")}
        className={cn(
          "flex-1",
          theme === "light" && "bg-accent *:fill-yellow-500 *:text-yellow-500"
        )}
      >
        <IconSun className="size-5" />
        <span className="sr-only">Light theme</span>
      </Button>
      <Button
        aria-label="System theme"
        variant="ghost"
        size="icon-sm"
        onClick={() => setTheme("system")}
        className={cn("flex-1", theme === "system" && "bg-accent *:fill-accent-foreground")}
      >
        <IconDeviceDesktop className="size-5" />
        <span className="sr-only">System theme</span>
      </Button>
      <Button
        aria-label="Dark theme"
        variant="ghost"
        size="icon-sm"
        onClick={() => setTheme("dark")}
        className={cn("flex-1", theme === "dark" && "bg-accent *:fill-accent-foreground")}
      >
        <IconMoonStars className="size-5" />
        <span className="sr-only">Dark theme</span>
      </Button>
    </MenuGroup>
  );
}
