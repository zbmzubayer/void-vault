"use client";

import { useState, useSyncExternalStore } from "react";

import { IconEye, IconEyeOff, IconHistory, IconX } from "@tabler/icons-react";

import { cn } from "@/lib/cn";

import { Button, buttonVariants } from "@/components/ui/button";
import {
  Dialog,
  DialogBody,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogPopup,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Tooltip, TooltipPopup, TooltipTrigger } from "@/components/ui/tooltip";
import { CopyButton } from "@/components/vault/copy-button";

import {
  clearGeneratorHistory,
  formatRelativeTime,
  getGeneratorHistory,
  removeGeneration,
  subscribeGeneratorHistory,
} from "./generator-history-store";

function entryKey(entry: { value: string; createdAt: number }): string {
  return `${entry.createdAt}-${entry.value}`;
}

/** Masked by default; each row reveals individually. */
function mask(value: string): string {
  return "•".repeat(Math.min(value.length, 24));
}

export function GeneratorHistory() {
  const history = useSyncExternalStore(subscribeGeneratorHistory, getGeneratorHistory);
  const [open, setOpen] = useState(false);
  const [revealed, setRevealed] = useState<Record<string, boolean>>({});

  function handleOpenChange(next: boolean) {
    setOpen(next);
    if (!next) {
      // Re-mask everything when the dialog closes.
      setRevealed({});
    }
  }

  function toggleRevealed(key: string) {
    setRevealed((previous) => ({ ...previous, [key]: !previous[key] }));
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger
        type="button"
        className={cn(buttonVariants({ variant: "ghost", size: "sm" }), "self-start")}
      >
        <IconHistory className="size-4" />
        History
        <span className="rounded bg-muted px-1 font-mono text-xs tabular-nums">
          {history.length}
        </span>
      </DialogTrigger>
      <DialogPopup className="max-w-xl">
        <DialogHeader>
          <DialogTitle>History</DialogTitle>
          <DialogDescription>
            This session only — cleared when you lock your vault.
          </DialogDescription>
        </DialogHeader>
        <DialogBody>
          {history.length === 0 ? (
            <p className="py-6 text-center text-muted-foreground text-sm">
              Nothing generated yet this session.
            </p>
          ) : (
            <ul className="flex flex-col gap-0.5">
              {history.map((entry) => {
                const key = entryKey(entry);
                const isRevealed = revealed[key] ?? false;
                return (
                  <li
                    key={key}
                    className="group flex items-center gap-2 rounded-lg px-3 py-1.5 transition-colors hover:bg-accent/50"
                  >
                    <span className="flex-1 truncate font-mono text-sm">
                      {isRevealed ? entry.value : mask(entry.value)}
                    </span>
                    <span className="shrink-0 text-muted-foreground text-xs tabular-nums">
                      {formatRelativeTime(entry.createdAt)}
                    </span>
                    <Tooltip>
                      <TooltipTrigger
                        type="button"
                        aria-label={isRevealed ? "Hide" : "Reveal"}
                        aria-pressed={isRevealed}
                        className={buttonVariants({ variant: "ghost", size: "icon-sm" })}
                        onClick={() => toggleRevealed(key)}
                      >
                        {isRevealed ? <IconEyeOff /> : <IconEye />}
                      </TooltipTrigger>
                      <TooltipPopup>{isRevealed ? "Hide" : "Reveal"}</TooltipPopup>
                    </Tooltip>
                    <CopyButton value={entry.value} variant="ghost" size="icon-sm" />
                    <Tooltip>
                      <TooltipTrigger
                        type="button"
                        aria-label="Remove from history"
                        className={buttonVariants({ variant: "ghost", size: "icon-sm" })}
                        onClick={() => removeGeneration(entry)}
                      >
                        <IconX />
                      </TooltipTrigger>
                      <TooltipPopup>Remove</TooltipPopup>
                    </Tooltip>
                  </li>
                );
              })}
            </ul>
          )}
        </DialogBody>
        {history.length > 0 && (
          <DialogFooter>
            <Button type="button" variant="danger-soft" onClick={clearGeneratorHistory}>
              Clear history
            </Button>
          </DialogFooter>
        )}
      </DialogPopup>
    </Dialog>
  );
}
