"use client";

import { useState } from "react";

import {
  Dialog,
  DialogBody,
  DialogDescription,
  DialogHeader,
  DialogPopup,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Tooltip, TooltipPopup, TooltipTrigger } from "@/components/ui/tooltip";

import { GeneratorPanel } from "./generator-panel";

interface GeneratorDialogProps {
  children: React.ReactNode;
  /** Applied to the trigger button (follows the folder-dialog convention). */
  triggerClassName?: string;
  /** When provided, shows a "Use this password" action that closes the dialog. */
  onUse?: (value: string) => void;
}

export function GeneratorDialog({ children, triggerClassName, onUse }: GeneratorDialogProps) {
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <Tooltip>
        <TooltipTrigger>
          <DialogTrigger className={triggerClassName}>{children}</DialogTrigger>
        </TooltipTrigger>
        <TooltipPopup>Generate password</TooltipPopup>
      </Tooltip>
      <DialogPopup className="max-w-xl">
        <DialogHeader>
          <DialogTitle>Password generator</DialogTitle>
          <DialogDescription>
            Generated locally in your browser — nothing is sent to the server.
          </DialogDescription>
        </DialogHeader>
        <DialogBody scrollArea={false} className="p-6 pt-2">
          <GeneratorPanel
            onUse={
              onUse
                ? (value) => {
                    onUse(value);
                    setOpen(false);
                  }
                : undefined
            }
          />
        </DialogBody>
      </DialogPopup>
    </Dialog>
  );
}
