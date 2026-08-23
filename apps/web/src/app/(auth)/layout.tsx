import Link from "next/link";

import { IconArrowLeft, IconCheck, IconShieldLock } from "@tabler/icons-react";

const highlights = [
  "End-to-end encrypted with AES-256-GCM",
  "Keys derived on your device, never on our servers",
  "Two-factor authentication and session control",
];

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid flex-1 lg:grid-cols-2">
      <aside className="relative hidden flex-col justify-between overflow-hidden border-border border-r bg-muted/30 p-10 lg:flex xl:p-14">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_50%_at_20%_0%,var(--color-primary)/10%,transparent)]"
        />

        <Link href="/" className="relative flex items-center gap-2.5 font-semibold tracking-tight">
          <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <IconShieldLock className="size-5" />
          </span>
          <span>Void Vault</span>
        </Link>

        <div className="relative flex flex-col gap-8">
          <h2 className="max-w-md text-balance font-semibold text-3xl tracking-tight xl:text-4xl">
            Your vault. Your keys. Nothing else.
          </h2>
          <ul className="flex flex-col gap-3">
            {highlights.map((highlight) => (
              <li key={highlight} className="flex items-center gap-3 text-muted-foreground text-sm">
                <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-success/15">
                  <IconCheck className="size-3.5 text-success" />
                </span>
                {highlight}
              </li>
            ))}
          </ul>
        </div>

        <p className="relative text-muted-foreground text-sm">
          Zero-knowledge by design — we couldn't read your vault even if we wanted to.
        </p>
      </aside>

      <div className="flex flex-col">
        <header className="flex items-center justify-between p-4 sm:p-6">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-muted-foreground text-sm transition-colors hover:text-foreground"
          >
            <IconArrowLeft className="size-4" />
            Back to home
          </Link>
          <Link href="/" className="flex items-center gap-2 font-semibold tracking-tight lg:hidden">
            <span className="flex size-7 items-center justify-center rounded-md bg-primary text-primary-foreground">
              <IconShieldLock className="size-4" />
            </span>
            <span>Void Vault</span>
          </Link>
        </header>

        <main className="flex flex-1 items-center justify-center px-4 pb-16 sm:px-6">
          <div className="w-full max-w-sm">{children}</div>
        </main>
      </div>
    </div>
  );
}
