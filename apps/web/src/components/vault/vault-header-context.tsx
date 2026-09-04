"use client";

import { createContext, useContext } from "react";

import type { VaultItemType } from "@/types/vault.types";

/**
 * Bridges vault workspace state up to the shell-level header. The header lives in
 * AppShell so it persists across page navigations; the workspace owns the data and
 * pushes it here whenever the title/count changes.
 */
export interface VaultHeaderData {
  title: string;
  count: number;
  onCreateItem: ((type: VaultItemType) => void) | null;
}

interface VaultHeaderContextValue {
  data: VaultHeaderData;
  setData: (data: VaultHeaderData) => void;
}

const VaultHeaderContext = createContext<VaultHeaderContextValue | null>(null);

export function useVaultHeaderData(): VaultHeaderData {
  const context = useContext(VaultHeaderContext);
  if (!context) {
    throw new Error("useVaultHeaderData must be used within VaultHeaderContext");
  }
  return context.data;
}

export function useSetVaultHeaderData(): (data: VaultHeaderData) => void {
  const context = useContext(VaultHeaderContext);
  if (!context) {
    throw new Error("useSetVaultHeaderData must be used within VaultHeaderContext");
  }
  return context.setData;
}

export { VaultHeaderContext };
