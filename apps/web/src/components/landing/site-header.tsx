"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { IconShieldLock } from "@tabler/icons-react";

import { cn } from "@/lib/cn";

import { buttonVariants } from "@/components/ui/button";

const navLinks = [
  { href: "#features", label: "Features" },
  { href: "#how-it-works", label: "How it works" },
  { href: "#security", label: "Security" },
];

export function SiteHeader() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    function onScroll() {
      setScrolled(window.scrollY > 12);
    }
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      data-scrolled={scrolled}
      className={cn(
        "sticky top-0 z-50 w-full border-b backdrop-blur-xl transition-all duration-300",
        scrolled
          ? "border-horizon/25 bg-void-deep/85 shadow-[0_0_32px_-12px_var(--color-horizon)]"
          : "border-border/60 bg-void-deep/60"
      )}
    >
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link href="/" className="group flex items-center gap-2.5 font-semibold tracking-tight">
          <span className="relative flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground transition-shadow duration-300 group-hover:shadow-[0_0_20px_-4px_var(--color-horizon)]">
            <IconShieldLock className="size-5" />
            <span
              aria-hidden
              className="absolute -inset-0.5 -z-10 rounded-lg bg-horizon/30 opacity-0 blur-md transition-opacity duration-300 group-hover:opacity-100"
            />
          </span>
          <span>Void Vault</span>
        </Link>

        <nav aria-label="Primary" className="hidden items-center gap-1 md:flex">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                buttonVariants({ variant: "ghost", size: "sm" }),
                "text-muted-foreground transition-colors hover:text-foreground"
              )}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Link href="/login" className={cn(buttonVariants({ variant: "ghost", size: "sm" }))}>
            Log in
          </Link>
          <Link href="/register" className={cn(buttonVariants({ size: "sm" }), "border-glow")}>
            Get started
          </Link>
        </div>
      </div>
    </header>
  );
}
