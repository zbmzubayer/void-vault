import Link from "next/link";

import { IconArrowRight, IconEyeOff, IconKey, IconLock } from "@tabler/icons-react";

import { cn } from "@/lib/cn";

import { buttonVariants } from "@/components/ui/button";

const trustPoints = ["AES-256-GCM", "Argon2id", "Zero-knowledge"];

export function Hero() {
  return (
    <section className="relative overflow-hidden">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(60%_50%_at_50%_0%,var(--color-primary)/10%,transparent)]"
      />

      <div className="mx-auto grid w-full max-w-6xl items-center gap-16 px-4 py-20 sm:px-6 lg:grid-cols-[1.1fr_1fr] lg:py-28">
        <div className="flex flex-col items-start gap-6">
          <span className="inline-flex items-center gap-2 rounded-full border border-border bg-muted/50 px-3 py-1 font-medium text-muted-foreground text-xs">
            <IconLock className="size-3.5" />
            Zero-knowledge by design
          </span>

          <h1 className="text-balance font-semibold text-4xl tracking-tight sm:text-5xl lg:text-6xl">
            Your secrets, encrypted before they ever leave your device.
          </h1>

          <p className="max-w-xl text-pretty text-lg text-muted-foreground">
            Void Vault is a password manager where encryption happens entirely in your browser. Our
            servers only ever store ciphertext — we couldn't read your vault even if we wanted to.
          </p>

          <div className="flex flex-wrap items-center gap-3">
            <Link href="/register" className={cn(buttonVariants({ size: "xl" }))}>
              Create your vault
              <IconArrowRight />
            </Link>
            <Link
              href="#how-it-works"
              className={cn(buttonVariants({ variant: "outline", size: "xl" }))}
            >
              How it works
            </Link>
          </div>

          <ul className="flex flex-wrap items-center gap-x-6 gap-y-2 text-muted-foreground text-sm">
            {trustPoints.map((point) => (
              <li key={point} className="flex items-center gap-2">
                <IconKey className="size-4" />
                {point}
              </li>
            ))}
          </ul>
        </div>

        <VaultItemPreview />
      </div>
    </section>
  );
}

function VaultItemPreview() {
  return (
    <div className="relative">
      <div
        aria-hidden
        className="absolute -inset-4 -z-10 rounded-3xl bg-[radial-gradient(50%_50%_at_50%_50%,var(--color-primary)/15%,transparent)] blur-2xl"
      />

      <div className="rounded-2xl border border-border bg-card p-6 shadow-xl">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="flex size-10 items-center justify-center rounded-lg bg-muted">
              <IconEyeOff className="size-5 text-muted-foreground" />
            </span>
            <div>
              <p className="font-medium text-sm">What the server sees</p>
              <p className="text-muted-foreground text-xs">Nothing readable. Ever.</p>
            </div>
          </div>
          <span className="rounded-full bg-success/15 px-2.5 py-1 font-medium text-success text-xs">
            Encrypted
          </span>
        </div>

        <div className="mt-6 space-y-4 font-mono text-xs">
          <div>
            <p className="mb-1.5 text-muted-foreground">encryptedTitle</p>
            <p className="break-all rounded-lg bg-muted px-3 py-2">U2FsdGVkX1+9vQm…r7Fz0aQ=</p>
          </div>
          <div>
            <p className="mb-1.5 text-muted-foreground">encryptedData</p>
            <p className="break-all rounded-lg bg-muted px-3 py-2">
              m9W3kF…c2V0aWQgYSBzZWNyZXQgaXMgbm8=…8fL2xP
            </p>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="mb-1.5 text-muted-foreground">iv</p>
              <p className="truncate rounded-lg bg-muted px-3 py-2">a1b2c3d4e5f6…</p>
            </div>
            <div>
              <p className="mb-1.5 text-muted-foreground">authTag</p>
              <p className="truncate rounded-lg bg-muted px-3 py-2">f6e5d4c3b2a1…</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
