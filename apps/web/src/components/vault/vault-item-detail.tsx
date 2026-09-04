"use client";

import { useEffect, useState } from "react";

import {
  IconCreditCard,
  IconEdit,
  IconEye,
  IconEyeOff,
  IconHeart,
  IconHeartFilled,
  IconIdBadge,
  IconKey,
  IconMenu,
  IconNote,
  IconTrash,
} from "@tabler/icons-react";

import {
  usePurgeVaultItem,
  useRestoreVaultItem,
  useToggleFavorite,
  useTrashVaultItem,
} from "@/hooks/use-vault";
import { cn } from "@/lib/cn";
import type {
  CardPayload,
  DecryptedVaultItem,
  IdentityPayload,
  LoginPayload,
} from "@/types/vault.types";

import {
  AlertDialog,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogPopup,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Menu, MenuItem, MenuPopup, MenuTrigger } from "@/components/ui/menu";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tooltip, TooltipPopup, TooltipTrigger } from "@/components/ui/tooltip";

import { CopyButton } from "./copy-button";
import { TotpField } from "./totp-field";

interface VaultItemDetailProps {
  item: DecryptedVaultItem;
  folderName?: string;
  onEdit: () => void;
  onClose: () => void;
}

function ItemIcon({ type }: { type: DecryptedVaultItem["type"] }) {
  switch (type) {
    case "LOGIN":
      return <IconKey className="size-5 text-primary" />;
    case "CARD":
      return <IconCreditCard className="size-5 text-warning" />;
    case "IDENTITY":
      return <IconIdBadge className="size-5 text-info" />;
    case "NOTE":
      return <IconNote className="size-5 text-info" />;
    default:
      return <IconKey className="size-5 text-muted-foreground" />;
  }
}

function DetailRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1">
      <span className="text-muted-foreground text-sm">{label}</span>
      <div className="group flex min-w-0 items-center gap-1.5 font-medium">{children}</div>
    </div>
  );
}

/** Masked secret with a per-value reveal toggle and copy button. */
function MaskedValue({ value, copyLabel }: { value: string; copyLabel: string }) {
  const [revealed, setRevealed] = useState(false);

  return (
    <>
      <span className="min-w-0 flex-1 break-all font-mono">{revealed ? value : "••••••••"}</span>
      <Button
        type="button"
        variant="ghost"
        size="icon-xs"
        onClick={() => setRevealed((previous) => !previous)}
        aria-label={revealed ? "Hide" : "Show"}
        aria-pressed={revealed}
      >
        {revealed ? <IconEyeOff /> : <IconEye />}
      </Button>
      <CopyButton value={value} label={copyLabel} className={hoverCopyClass} />
    </>
  );
}

function DetailSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-3">
      <h3 className="font-medium text-muted-foreground text-sm">{title}</h3>
      <div className="flex flex-col gap-4">{children}</div>
    </div>
  );
}

function formatDate(value: string): string {
  return new Date(value).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });
}

const hoverCopyClass =
  "opacity-0 transition-opacity focus-within:opacity-100 group-hover:opacity-100";

export function VaultItemDetail({ item, folderName, onEdit, onClose }: VaultItemDetailProps) {
  const toggleFavorite = useToggleFavorite();
  const trashItem = useTrashVaultItem();
  const restoreItem = useRestoreVaultItem();
  const purgeItem = usePurgeVaultItem();

  const [purgeConfirmOpen, setPurgeConfirmOpen] = useState(false);

  // "e" enters edit from anywhere in the panel, unless focus is in a form control.
  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key !== "e" || event.metaKey || event.ctrlKey || event.altKey) return;
      const target = event.target;
      if (
        target instanceof HTMLElement &&
        ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName)
      ) {
        return;
      }
      if (item.isTrash) return;
      onEdit();
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [item.isTrash, onEdit]);

  // Escape closes the panel (dirty-guarded via onClose), unless a dialog is
  // open or focus is in a form control (e.g. the vault search).
  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key !== "Escape" || purgeConfirmOpen) return;
      const target = event.target;
      if (target instanceof HTMLElement) {
        if (["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName) || target.isContentEditable) {
          return;
        }
        if (target.closest('[role="dialog"]')) return;
      }
      event.preventDefault();
      onClose();
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose, purgeConfirmOpen]);

  function handleToggleFavorite() {
    toggleFavorite(item);
  }

  function handleTrash() {
    trashItem.mutate(item.id);
  }

  function handleRestore() {
    restoreItem.mutate(item.id);
  }

  function handlePurge() {
    purgeItem.mutate(item.id, {
      onSettled: () => setPurgeConfirmOpen(false),
    });
  }

  const login = item.type === "LOGIN" ? (item.payload as LoginPayload) : null;
  const card = item.type === "CARD" ? (item.payload as CardPayload) : null;
  const identity = item.type === "IDENTITY" ? (item.payload as IdentityPayload) : null;
  const noteText = item.type === "NOTE" ? (item.payload as { text?: string }).text : undefined;

  const identityAddress = [identity?.city, identity?.state].filter(Boolean).join(", ");
  const identityCityLine = [identityAddress, identity?.zip].filter(Boolean).join(" ");

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex flex-col gap-3 border-b p-4">
        <div className="flex items-start gap-3">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-muted">
            <ItemIcon type={item.type} />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <h2 className="truncate font-semibold">{item.title}</h2>
              {item.isFavorite && <IconHeartFilled className="size-3.5 shrink-0 text-warning" />}
            </div>
            {folderName && (
              <Badge variant="outline" className="mt-1">
                {folderName}
              </Badge>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Tooltip>
            <TooltipTrigger
              type="button"
              aria-label="Edit"
              disabled={item.isTrash}
              className={cn(buttonVariants({ size: "sm" }))}
              onClick={onEdit}
            >
              <IconEdit />
              Edit
            </TooltipTrigger>
            <TooltipPopup>Edit (e)</TooltipPopup>
          </Tooltip>

          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            onClick={handleToggleFavorite}
            aria-label={item.isFavorite ? "Remove from favorites" : "Add to favorites"}
          >
            {item.isFavorite ? (
              <IconHeartFilled className="size-4 text-warning" />
            ) : (
              <IconHeart className="size-4" />
            )}
          </Button>

          <Menu>
            <MenuTrigger
              className={cn(buttonVariants({ variant: "ghost", size: "icon-sm" }))}
              aria-label="More options"
            >
              <IconMenu className="size-4" />
            </MenuTrigger>
            <MenuPopup positionerProps={{ align: "end" }}>
              {item.isTrash ? (
                <>
                  <MenuItem onClick={handleRestore} disabled={restoreItem.isPending}>
                    Restore
                  </MenuItem>
                  <MenuItem variant="danger" onClick={() => setPurgeConfirmOpen(true)}>
                    Delete forever
                  </MenuItem>
                </>
              ) : (
                <MenuItem variant="danger" onClick={handleTrash} disabled={trashItem.isPending}>
                  <IconTrash />
                  Move to trash
                </MenuItem>
              )}
            </MenuPopup>
          </Menu>
        </div>
      </div>

      <ScrollArea className="flex-1">
        <div className="flex flex-col gap-4 p-4 sm:p-6">
          {login?.email && (
            <DetailRow label="Email">
              <span className="min-w-0 flex-1 truncate">{login.email}</span>
              <CopyButton value={login.email} label="Email copied" className={hoverCopyClass} />
            </DetailRow>
          )}

          {login?.username && (
            <DetailRow label="Username">
              <span className="min-w-0 flex-1 truncate">{login.username}</span>
              <CopyButton
                value={login.username}
                label="Username copied"
                className={hoverCopyClass}
              />
            </DetailRow>
          )}

          {login?.password && (
            <DetailRow label="Password">
              <MaskedValue value={login.password} copyLabel="Password copied" />
            </DetailRow>
          )}

          {login?.totpSecret && (
            <DetailRow label="Authenticator code">
              <TotpField secret={login.totpSecret} />
            </DetailRow>
          )}

          {login?.url && (
            <DetailRow label="Website">
              <a
                href={login.url}
                target="_blank"
                rel="noopener noreferrer"
                className="min-w-0 flex-1 truncate text-primary hover:underline"
              >
                {login.url}
              </a>
              <CopyButton value={login.url} label="URL copied" className={hoverCopyClass} />
            </DetailRow>
          )}

          {login?.notes && (
            <DetailRow label="Notes">
              <p className="min-w-0 flex-1 whitespace-pre-wrap">{login.notes}</p>
            </DetailRow>
          )}

          {noteText && (
            <DetailRow label="Note">
              <p className="min-w-0 flex-1 whitespace-pre-wrap">{noteText}</p>
            </DetailRow>
          )}

          {card && (
            <>
              {card.name && (
                <DetailRow label="Name on card">
                  <span className="min-w-0 flex-1 truncate">{card.name}</span>
                  <CopyButton value={card.name} label="Name copied" className={hoverCopyClass} />
                </DetailRow>
              )}

              {card.number && (
                <DetailRow label="Card number">
                  <span className="min-w-0 flex-1 break-all font-mono">{card.number}</span>
                  <CopyButton
                    value={card.number}
                    label="Card number copied"
                    className={hoverCopyClass}
                  />
                </DetailRow>
              )}

              {card.expiry && (
                <DetailRow label="Expiration date">
                  <span className="min-w-0 flex-1">{card.expiry}</span>
                </DetailRow>
              )}

              {card.code && (
                <DetailRow label="Security code">
                  <MaskedValue value={card.code} copyLabel="Security code copied" />
                </DetailRow>
              )}

              {card.pin && (
                <DetailRow label="PIN">
                  <MaskedValue value={card.pin} copyLabel="PIN copied" />
                </DetailRow>
              )}

              {card.notes && (
                <DetailRow label="Note">
                  <p className="min-w-0 flex-1 whitespace-pre-wrap">{card.notes}</p>
                </DetailRow>
              )}
            </>
          )}

          {identity && (
            <>
              <DetailSection title="Personal details">
                {identity.fullName && (
                  <DetailRow label="Full name">
                    <span className="min-w-0 flex-1 truncate">{identity.fullName}</span>
                    <CopyButton
                      value={identity.fullName}
                      label="Name copied"
                      className={hoverCopyClass}
                    />
                  </DetailRow>
                )}

                {identity.email && (
                  <DetailRow label="Email">
                    <span className="min-w-0 flex-1 truncate">{identity.email}</span>
                    <CopyButton
                      value={identity.email}
                      label="Email copied"
                      className={hoverCopyClass}
                    />
                  </DetailRow>
                )}

                {identity.phone && (
                  <DetailRow label="Phone">
                    <span className="min-w-0 flex-1 truncate">{identity.phone}</span>
                    <CopyButton
                      value={identity.phone}
                      label="Phone copied"
                      className={hoverCopyClass}
                    />
                  </DetailRow>
                )}

                {identity.company && (
                  <DetailRow label="Company">
                    <span className="min-w-0 flex-1 truncate">{identity.company}</span>
                    <CopyButton
                      value={identity.company}
                      label="Company copied"
                      className={hoverCopyClass}
                    />
                  </DetailRow>
                )}
              </DetailSection>

              {(identity.address1 ||
                identity.address2 ||
                identity.address3 ||
                identity.street ||
                identityCityLine ||
                identity.country) && (
                <DetailSection title="Address">
                  {identity.address1 && (
                    <DetailRow label="Address 1">
                      <span className="min-w-0 flex-1">{identity.address1}</span>
                    </DetailRow>
                  )}
                  {identity.address2 && (
                    <DetailRow label="Address 2">
                      <span className="min-w-0 flex-1">{identity.address2}</span>
                    </DetailRow>
                  )}
                  {identity.address3 && (
                    <DetailRow label="Address 3">
                      <span className="min-w-0 flex-1">{identity.address3}</span>
                    </DetailRow>
                  )}
                  {identity.street && (
                    <DetailRow label="Street">
                      <span className="min-w-0 flex-1">{identity.street}</span>
                    </DetailRow>
                  )}
                  {identityCityLine && (
                    <DetailRow label="City / State / ZIP">
                      <span className="min-w-0 flex-1">{identityCityLine}</span>
                    </DetailRow>
                  )}
                  {identity.country && (
                    <DetailRow label="Country / Region">
                      <span className="min-w-0 flex-1">{identity.country}</span>
                    </DetailRow>
                  )}
                </DetailSection>
              )}

              {(identity.ssn || identity.passportNumber || identity.licenseNumber) && (
                <DetailSection title="Identification">
                  {identity.ssn && (
                    <DetailRow label="Social security number">
                      <span className="min-w-0 flex-1 break-all font-mono">{identity.ssn}</span>
                      <CopyButton
                        value={identity.ssn}
                        label="SSN copied"
                        className={hoverCopyClass}
                      />
                    </DetailRow>
                  )}
                  {identity.passportNumber && (
                    <DetailRow label="Passport number">
                      <span className="min-w-0 flex-1">{identity.passportNumber}</span>
                      <CopyButton
                        value={identity.passportNumber}
                        label="Passport number copied"
                        className={hoverCopyClass}
                      />
                    </DetailRow>
                  )}
                  {identity.licenseNumber && (
                    <DetailRow label="License number">
                      <span className="min-w-0 flex-1">{identity.licenseNumber}</span>
                      <CopyButton
                        value={identity.licenseNumber}
                        label="License number copied"
                        className={hoverCopyClass}
                      />
                    </DetailRow>
                  )}
                </DetailSection>
              )}

              {(identity.x || identity.linkedin) && (
                <DetailSection title="Social">
                  {identity.x && (
                    <DetailRow label="X">
                      <span className="min-w-0 flex-1 truncate">{identity.x}</span>
                      <CopyButton
                        value={identity.x}
                        label="X handle copied"
                        className={hoverCopyClass}
                      />
                    </DetailRow>
                  )}
                  {identity.linkedin && (
                    <DetailRow label="LinkedIn">
                      <span className="min-w-0 flex-1 truncate">{identity.linkedin}</span>
                      <CopyButton
                        value={identity.linkedin}
                        label="LinkedIn copied"
                        className={hoverCopyClass}
                      />
                    </DetailRow>
                  )}
                </DetailSection>
              )}

              {identity.notes && (
                <DetailRow label="Note">
                  <p className="min-w-0 flex-1 whitespace-pre-wrap">{identity.notes}</p>
                </DetailRow>
              )}
            </>
          )}

          <div className="flex flex-col gap-3 rounded-lg border px-4 py-3 text-xs">
            <div className="flex items-center justify-between gap-3">
              <span>Created</span>
              <span className="text-muted-foreground">{formatDate(item.createdAt)}</span>
            </div>
            <div className="flex items-center justify-between gap-3">
              <span>Last updated</span>
              <span className="text-muted-foreground">{formatDate(item.updatedAt)}</span>
            </div>
          </div>
        </div>
      </ScrollArea>

      <AlertDialog open={purgeConfirmOpen} onOpenChange={setPurgeConfirmOpen}>
        <AlertDialogPopup>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete forever?</AlertDialogTitle>
            <AlertDialogDescription>
              &quot;{item.title}&quot; will be permanently deleted. This cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <Button type="button" variant="ghost" onClick={() => setPurgeConfirmOpen(false)}>
              Cancel
            </Button>
            <Button
              type="button"
              variant="danger"
              onClick={handlePurge}
              disabled={purgeItem.isPending}
            >
              <IconTrash />
              Delete forever
            </Button>
          </AlertDialogFooter>
        </AlertDialogPopup>
      </AlertDialog>
    </div>
  );
}
