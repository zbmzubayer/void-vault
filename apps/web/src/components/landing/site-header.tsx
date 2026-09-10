"use client";

import { useMotionValueEvent, useScroll } from "motion/react";
import Link from "next/link";
import { useState } from "react";

import { IconShieldLock } from "@tabler/icons-react";

import { cn } from "@/lib/cn";

import { buttonVariants } from "@/components/ui/button";

const navLinks = [
  { href: "#features", label: "Features" },
  { href: "#how-it-works", label: "How it works" },
  { href: "#security", label: "Security" },
];

export function SiteHeader() {
  const { scrollY } = useScroll();
  const [scrolled, setScrolled] = useState(false);

  useMotionValueEvent(scrollY, "change", (latest) => {
    setScrolled(latest > 8);
  });

  return (
    <header
      className={cn(
        "sticky top-0 z-50 w-full border-b backdrop-blur-lg transition-[background-color,border-color,box-shadow] duration-300",
        scrolled
          ? "border-primary/15 bg-background/90 shadow-lg shadow-primary/5"
          : "border-border/40 bg-background/60"
      )}
    >
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5 font-semibold tracking-tight">
          <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-md shadow-primary/40">
            <IconShieldLock className="size-5" />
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
                "group relative text-muted-foreground hover:text-foreground"
              )}
            >
              {link.label}
              <span
                aria-hidden
                className="absolute inset-x-2.5 bottom-0.5 h-px origin-left scale-x-0 bg-gradient-to-r from-primary to-emerald-300 transition-transform duration-300 group-hover:scale-x-100"
              />
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Link href="/login" className={cn(buttonVariants({ variant: "ghost", size: "sm" }))}>
            Log in
          </Link>
          <Link
            href="/register"
            className={cn(buttonVariants({ size: "sm" }), "shadow-lg shadow-primary/25")}
          >
            Get started
          </Link>
        </div>
      </div>
    </header>
  );
}
