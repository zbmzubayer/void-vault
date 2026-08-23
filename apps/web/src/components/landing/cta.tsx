import Link from "next/link";

import { IconArrowRight } from "@tabler/icons-react";

import { cn } from "@/lib/cn";

import { buttonVariants } from "@/components/ui/button";

export function Cta() {
  return (
    <section className="border-border/60 border-t">
      <div className="mx-auto w-full max-w-6xl px-4 py-20 sm:px-6 lg:py-28">
        <div className="relative overflow-hidden rounded-3xl border border-border bg-card px-6 py-16 text-center sm:px-16">
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(50%_60%_at_50%_0%,var(--color-primary)/12%,transparent)]"
          />
          <div className="relative mx-auto max-w-2xl">
            <h2 className="text-balance font-semibold text-3xl tracking-tight sm:text-4xl">
              Take back control of your credentials.
            </h2>
            <p className="mt-4 text-pretty text-lg text-muted-foreground">
              Create your vault in under a minute. Your master password is the only key — and it
              stays with you.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <Link href="/register" className={cn(buttonVariants({ size: "xl" }))}>
                Get started free
                <IconArrowRight />
              </Link>
              <Link
                href="/login"
                className={cn(buttonVariants({ variant: "outline", size: "xl" }))}
              >
                Log in
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
