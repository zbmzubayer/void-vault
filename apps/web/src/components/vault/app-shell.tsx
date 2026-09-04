"use client";

import { useState } from "react";

import { ENV_PUBLIC } from "@/config/env-public";
import { useIdleTimeout } from "@/lib/idle-timeout";
import { useVaultKey } from "@/providers/vault-key-provider";

import { toastManager } from "@/components/ui/toast";

import { UnlockScreen } from "./unlock-screen";
import { VaultHeader } from "./vault-header";
import { VaultHeaderContext, type VaultHeaderData } from "./vault-header-context";
import { VaultSidebar } from "./vault-sidebar";

export function AppShell({ children }: { children: React.ReactNode }) {
  const { isUnlocked, lockVault } = useVaultKey();
  const [headerData, setHeaderData] = useState<VaultHeaderData>({
    title: "",
    count: 0,
    onCreateItem: null,
  });

  // 0 disables auto-lock entirely.
  const lockTimeoutMinutes = ENV_PUBLIC.NEXT_PUBLIC_VAULT_LOCK_TIMEOUT_MINUTES;

  useIdleTimeout(
    () => {
      if (!isUnlocked) {
        return;
      }
      lockVault();
      toastManager.add({ title: "Locked due to inactivity", type: "info" });
    },
    { timeoutMinutes: lockTimeoutMinutes, enabled: isUnlocked && lockTimeoutMinutes > 0 }
  );

  if (!isUnlocked) {
    return <UnlockScreen />;
  }

  return (
    <div className="flex h-screen w-full overflow-hidden bg-background">
      <VaultSidebar />
      <VaultHeaderContext.Provider value={{ data: headerData, setData: setHeaderData }}>
        <div className="flex min-w-0 flex-1 flex-col">
          <VaultHeader
            title={headerData.title}
            count={headerData.count}
            onCreateItem={headerData.onCreateItem}
          />
          <main className="flex min-h-0 flex-1 flex-col overflow-hidden">{children}</main>
        </div>
      </VaultHeaderContext.Provider>
    </div>
  );
}
