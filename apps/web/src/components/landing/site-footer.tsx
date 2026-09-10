import Link from "next/link";

import { IconShieldLock } from "@tabler/icons-react";

const footerLinks = [
  { href: "#features", label: "Features" },
  { href: "#how-it-works", label: "How it works" },
  { href: "#security", label: "Security" },
  { href: "/login", label: "Log in" },
  { href: "/register", label: "Get started" },
];

export function SiteFooter() {
  return (
    <footer className="border-border/60 border-t bg-void-deep">
      <div className="mx-auto flex w-full max-w-6xl flex-col items-center justify-between gap-6 px-4 py-10 sm:flex-row sm:px-6">
        <Link href="/" className="flex items-center gap-2 font-semibold tracking-tight">
          <span className="flex size-7 items-center justify-center rounded-md bg-primary text-primary-foreground">
            <IconShieldLock className="size-4" />
          </span>
          <span>Void Vault</span>
        </Link>

        <nav
          aria-label="Footer"
          className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2"
        >
          {footerLinks.map((link) => (
            <Link
              key={link.href + link.label}
              href={link.href}
              className="text-muted-foreground text-sm transition-colors hover:text-foreground"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-4">
          <p className="flex items-center gap-2 font-mono text-muted-foreground text-xs">
            <span aria-hidden className="size-1.5 animate-pulse-glow rounded-full bg-success" />
            All systems encrypted
          </p>
          <p className="text-muted-foreground text-sm">
            &copy; {new Date().getFullYear()} Void Vault
          </p>
        </div>
      </div>
    </footer>
  );
}
