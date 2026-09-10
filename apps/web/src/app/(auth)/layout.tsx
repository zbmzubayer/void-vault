import Link from "next/link";

import { IconArrowLeft, IconShieldLock } from "@tabler/icons-react";

import { AuthAside } from "@/components/auth/auth-aside";
import { AuthContent } from "@/components/auth/auth-content";
import { AuroraBackground } from "@/components/motion/aurora-background";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="theme-aurora grid flex-1 bg-background text-foreground lg:grid-cols-2">
      <aside className="relative hidden flex-col overflow-hidden border-border border-r bg-muted/30 p-10 lg:flex xl:p-14">
        <AuroraBackground />
        <AuthAside />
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
          <AuthContent className="w-full max-w-sm">{children}</AuthContent>
        </main>
      </div>
    </div>
  );
}
