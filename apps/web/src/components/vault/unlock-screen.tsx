"use client";

import { useState } from "react";

import { IconAlertCircle, IconShieldLock } from "@tabler/icons-react";

import { useLogout } from "@/hooks/use-auth";
import { unlockVaultService } from "@/services/auth.api";

import { Button } from "@/components/ui/button";
import { PasswordInput } from "@/components/ui/password-input";
import { Spinner } from "@/components/ui/spinner";

export function UnlockScreen() {
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const logout = useLogout();

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      await unlockVaultService(password);
    } catch {
      setError("Incorrect master password. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background p-4">
      <div className="flex w-full max-w-sm flex-col gap-6">
        <div className="flex flex-col items-center gap-3 text-center">
          <div className="flex size-12 items-center justify-center rounded-xl bg-primary text-primary-foreground">
            <IconShieldLock className="size-7" />
          </div>
          <div>
            <h1 className="font-semibold text-2xl tracking-tight">Vault locked</h1>
            <p className="text-muted-foreground text-sm">
              Enter your master password to unlock your vault.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <PasswordInput
            placeholder="Master password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            autoFocus
          />

          {error && (
            <div className="flex items-center gap-2 rounded-lg border border-danger/30 bg-danger/10 px-3 py-2 text-danger text-sm">
              <IconAlertCircle className="size-4 shrink-0" />
              {error}
            </div>
          )}

          <Button type="submit" disabled={isLoading || !password} className="w-full">
            {isLoading && <Spinner />}
            Unlock vault
          </Button>
        </form>

        <Button
          type="button"
          variant="ghost"
          className="w-full"
          onClick={() => logout.mutate()}
          disabled={logout.isPending}
        >
          {logout.isPending ? "Logging out..." : "Log out"}
        </Button>
      </div>
    </div>
  );
}
