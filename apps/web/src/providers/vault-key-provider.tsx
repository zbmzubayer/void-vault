"use client";

import { createContext, useContext, useEffect, useSyncExternalStore } from "react";

import { clearVaultKey, getVaultKey, subscribeVaultKey } from "@/lib/vault-key-store";

interface VaultKeyContextValue {
  /** Whether the vault key is currently unlocked in memory. */
  isUnlocked: boolean;
  /** Drops the vault key from memory (logout / manual lock). */
  lockVault: () => void;
}

const VaultKeyContext = createContext<VaultKeyContextValue>({
  isUnlocked: false,
  lockVault: () => {},
});

export function VaultKeyProvider({ children }: { children: React.ReactNode }) {
  const isUnlocked = useSyncExternalStore(
    subscribeVaultKey,
    () => getVaultKey() !== null,
    () => false
  );

  useEffect(() => {
    // Best-effort: drop the key when the tab is closed or reloaded.
    window.addEventListener("beforeunload", clearVaultKey);
    return () => window.removeEventListener("beforeunload", clearVaultKey);
  }, []);

  return (
    <VaultKeyContext.Provider value={{ isUnlocked, lockVault: clearVaultKey }}>
      {children}
    </VaultKeyContext.Provider>
  );
}

export function useVaultKey(): VaultKeyContextValue {
  return useContext(VaultKeyContext);
}
