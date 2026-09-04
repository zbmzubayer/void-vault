"use client";

import { useMemo } from "react";

import { copyWithAutoClear } from "@/lib/clipboard";
import { formatTotpCode, parseTotpSecret } from "@/lib/totp/totp";
import { useTotpCode } from "@/lib/totp/use-totp-code";

import { toastManager } from "@/components/ui/toast";

interface TotpFieldProps {
  secret: string;
}

/**
 * Live authenticator code for the readonly detail view: generates a fresh code
 * on a 1s ticker (cancelled on unmount), shows seconds remaining, and copies
 * on click. An unparseable secret is rendered masked with an "Invalid key" note.
 */
export function TotpField({ secret }: TotpFieldProps) {
  const parsed = useMemo(() => {
    try {
      return parseTotpSecret(secret);
    } catch {
      return null;
    }
  }, [secret]);

  const { code, secondsLeft } = useTotpCode(parsed);

  if (!parsed) {
    return (
      <div className="flex min-w-0 flex-col gap-0.5">
        <span className="truncate font-mono">{secret.replace(/[^\s]/g, "•")}</span>
        <span className="text-muted-foreground text-sm">Invalid key</span>
      </div>
    );
  }

  function handleCopy() {
    if (!code) return;
    copyWithAutoClear(code)
      .then(() => toastManager.add({ title: "Code copied", type: "success" }))
      .catch(() => toastManager.add({ title: "Failed to copy to clipboard", type: "error" }));
  }

  return (
    <button
      type="button"
      onClick={handleCopy}
      aria-label="Copy authenticator code"
      className="flex items-center gap-2 rounded-lg font-mono hover:bg-accent/50"
    >
      <span className="text-base">{code ? formatTotpCode(code) : "··· ···"}</span>
      <span className="text-muted-foreground text-sm">· {secondsLeft ?? parsed.period}s</span>
    </button>
  );
}
