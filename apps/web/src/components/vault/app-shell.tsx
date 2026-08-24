"use client";

import { useVaultKey } from "@/providers/vault-key-provider";

import { UnlockScreen } from "./unlock-screen";
import { VaultHeader } from "./vault-header";
import { VaultSidebar } from "./vault-sidebar";

export function AppShell({ children }: { children: React.ReactNode }) {
  const { isUnlocked } = useVaultKey();

  if (!isUnlocked) {
    return <UnlockScreen />;
  }

  return (
    <div className="flex h-screen w-full overflow-hidden bg-background">
      <VaultSidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <VaultHeader />
        <main className="flex min-h-0 flex-1 flex-col overflow-hidden">{children}</main>
      </div>
    </div>
  );
}
