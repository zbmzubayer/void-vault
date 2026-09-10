import Link from "next/link";

import { IconArrowLeft, IconCheck, IconShieldLock } from "@tabler/icons-react";

import { AuthTerminal } from "@/components/auth/auth-terminal";
import { VoidField } from "@/components/landing/void-field";

const highlights = [
  "End-to-end encrypted with AES-256-GCM",
  "Keys derived on your device, never on our servers",
  "Two-factor authentication and session control",
];

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="dark grid min-h-full flex-1 bg-void-deep text-foreground lg:grid-cols-2">
      <aside className="relative hidden flex-col justify-between overflow-hidden border-border border-r bg-void-gradient p-10 text-foreground lg:flex xl:p-14">
        <VoidField density={70} />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_50%_at_20%_0%,var(--color-horizon)/12%,transparent)]"
        />

        <Link href="/" className="relative flex items-center gap-2.5 font-semibold tracking-tight">
          <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <IconShieldLock className="size-5" />
          </span>
          <span>Void Vault</span>
        </Link>

        <div className="relative flex flex-col gap-6">
          <h2 className="max-w-md text-balance font-semibold text-3xl tracking-tight xl:text-4xl">
            Your vault. Your keys.{" "}
            <span className="bg-[linear-gradient(100deg,var(--color-horizon),var(--color-nebula))] bg-clip-text text-transparent">
              Nothing else.
            </span>
          </h2>
          <AuthTerminal />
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

        <p className="relative font-mono text-muted-foreground text-xs uppercase tracking-widest">
          Zero-knowledge by design — no plaintext, ever.
        </p>
      </aside>

      <div className="relative flex flex-col overflow-hidden">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(50%_30%_at_50%_0%,var(--color-horizon)/8%,transparent)]"
        />
        <header className="relative flex items-center justify-between p-4 sm:p-6">
          <Link
            href="/"
            className="group inline-flex items-center gap-2 text-muted-foreground text-sm transition-colors hover:text-foreground"
          >
            <IconArrowLeft className="size-4 transition-transform duration-200 group-hover:-translate-x-0.5" />
            Back to home
          </Link>
          <Link href="/" className="flex items-center gap-2 font-semibold tracking-tight lg:hidden">
            <span className="flex size-7 items-center justify-center rounded-md bg-primary text-primary-foreground">
              <IconShieldLock className="size-4" />
            </span>
            <span>Void Vault</span>
          </Link>
        </header>

        <main className="relative flex flex-1 items-center justify-center px-4 pb-16 sm:px-6">
          <div className="w-full max-w-sm">{children}</div>
        </main>
      </div>
    </div>
  );
}
