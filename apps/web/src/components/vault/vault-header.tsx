"use client";

import { useRouter, useSearchParams } from "next/navigation";

import { IconPlus, IconSearch, IconSortAscending } from "@tabler/icons-react";

import type { VaultSort } from "@/types/vault.types";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectItem,
  SelectPopup,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const sortOptions = [
  { value: "updatedDesc", label: "Recently updated" },
  { value: "titleAsc", label: "Title (A–Z)" },
];

interface VaultHeaderProps {
  title: string;
  count: number;
  onCreateItem: (() => void) | null;
}

export function VaultHeader({ title, count, onCreateItem }: VaultHeaderProps) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const search = searchParams.get("search") ?? "";
  const sort = (searchParams.get("sort") ?? "updatedDesc") as VaultSort;

  function replaceParams(params: URLSearchParams) {
    const query = params.toString();
    router.replace(query ? `/vault?${query}` : "/vault", { scroll: false });
  }

  function handleSearchChange(value: string) {
    const params = new URLSearchParams(searchParams);
    if (value) {
      params.set("search", value);
    } else {
      params.delete("search");
    }
    replaceParams(params);
  }

  function handleSortChange(value: unknown) {
    const sortValue = value as string;
    const params = new URLSearchParams(searchParams);
    if (sortValue === "updatedDesc") {
      params.delete("sort");
    } else {
      params.set("sort", sortValue);
    }
    replaceParams(params);
  }

  return (
    <header className="flex flex-wrap items-center justify-between gap-3 border-b px-4 py-3">
      <div>
        <h1 className="font-semibold text-lg">{title}</h1>
        <p className="text-muted-foreground text-sm">
          {count} {count === 1 ? "item" : "items"}
        </p>
      </div>

      <div className="flex items-center gap-2">
        <div className="relative">
          <IconSearch className="absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            id="vault-search"
            type="search"
            placeholder="Search vault..."
            value={search}
            onChange={(event) => handleSearchChange(event.target.value)}
            className="w-40 pl-8 sm:w-56"
          />
        </div>

        <Select items={sortOptions} value={sort} onValueChange={handleSortChange}>
          <SelectTrigger size="sm" className="w-52">
            <IconSortAscending className="size-4" />
            <SelectValue placeholder="Sort by" />
          </SelectTrigger>
          <SelectPopup>
            {sortOptions.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectPopup>
        </Select>

        <Button size="sm" disabled={!onCreateItem} onClick={onCreateItem ?? undefined}>
          <IconPlus className="size-4" />
          New item
        </Button>
      </div>
    </header>
  );
}
