"use client";

import { useState } from "react";

import { IconCheck, IconCopy } from "@tabler/icons-react";

import { cn } from "@/lib/cn";

import { type Button, buttonVariants } from "@/components/ui/button";
import { toastManager } from "@/components/ui/toast";
import { Tooltip, TooltipPopup, TooltipTrigger } from "@/components/ui/tooltip";

interface CopyButtonProps {
  value: string;
  label?: string;
  variant?: React.ComponentProps<typeof Button>["variant"];
  size?: React.ComponentProps<typeof Button>["size"];
  className?: string;
}

export function CopyButton({
  value,
  label = "Copied",
  variant = "ghost",
  size = "icon-xs",
  className,
}: CopyButtonProps) {
  const [copied, setCopied] = useState(false);

  async function handleCopy(event: React.MouseEvent<HTMLButtonElement>) {
    event.stopPropagation();
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      toastManager.add({ title: label, type: "success" });

      // Best-effort clipboard clear after 30 seconds
      window.setTimeout(() => {
        void navigator.clipboard.writeText("");
      }, 30_000);

      window.setTimeout(() => setCopied(false), 2_000);
    } catch {
      toastManager.add({ title: "Failed to copy to clipboard", type: "error" });
    }
  }

  return (
    <Tooltip>
      <TooltipTrigger
        type="button"
        onClick={handleCopy}
        aria-label="Copy"
        className={cn(buttonVariants({ variant, size }), className)}
      >
        {copied ? <IconCheck className="size-4 text-success" /> : <IconCopy className="size-4" />}
      </TooltipTrigger>
      <TooltipPopup>Copy</TooltipPopup>
    </Tooltip>
  );
}
