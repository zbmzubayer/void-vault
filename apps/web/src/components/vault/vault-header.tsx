"use client";

import { useRouter, useSearchParams } from "next/navigation";

import { IconSearch } from "@tabler/icons-react";

import { Input } from "@/components/ui/input";
import { UserMenu } from "./user-menu";

export function VaultHeader() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const search = searchParams.get("search") ?? "";

  function handleSearchChange(value: string) {
    const params = new URLSearchParams(searchParams);
    if (value) {
      params.set("search", value);
    } else {
      params.delete("search");
    }
    router.replace(`/vault?${params.toString()}`, { scroll: false });
  }

  return (
    <header className="flex items-center justify-between gap-4 border-b px-4 py-3">
      <div className="relative flex max-w-md flex-1 items-center">
        <IconSearch className="absolute left-2.5 size-4 text-muted-foreground" />
        <Input
          type="search"
          placeholder="Search vault..."
          value={search}
          onChange={(event) => handleSearchChange(event.target.value)}
          className="pl-8"
        />
      </div>

      <div className="flex items-center gap-2">
        <UserMenu />
      </div>
    </header>
  );
}
