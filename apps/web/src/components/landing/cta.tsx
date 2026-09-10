import Link from "next/link";

import { IconArrowRight, IconKey } from "@tabler/icons-react";

import { cn } from "@/lib/cn";

import { Reveal } from "@/components/landing/reveal";
import { buttonVariants } from "@/components/ui/button";

export function Cta() {
  return (
    <section className="relative border-border/60 border-t">
      <div className="mx-auto w-full max-w-6xl px-4 py-20 sm:px-6 lg:py-28">
        <Reveal>
          <div className="relative overflow-hidden rounded-3xl border border-horizon/25 bg-card/70 px-6 py-16 text-center backdrop-blur sm:px-16">
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(50%_60%_at_50%_0%,var(--color-horizon)/16%,transparent)]"
            />
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 opacity-60"
              style={{
                backgroundImage:
                  "radial-gradient(1px 1px at 20% 30%, var(--color-horizon) 100%, transparent 100%), radial-gradient(1px 1px at 70% 20%, var(--color-nebula) 100%, transparent 100%), radial-gradient(1.5px 1.5px at 40% 70%, var(--color-horizon) 100%, transparent 100%), radial-gradient(1px 1px at 85% 65%, white 100%, transparent 100%)",
              }}
            />
            <IconKey
              aria-hidden
              className="absolute top-8 left-8 hidden size-6 animate-orbit text-horizon/40 sm:block"
            />
            <IconKey
              aria-hidden
              className="absolute right-10 bottom-10 hidden size-5 animate-float text-nebula/40 sm:block"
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
                <Link
                  href="/register"
                  className={cn(buttonVariants({ size: "xl" }), "group border-glow")}
                >
                  Get started free
                  <IconArrowRight className="transition-transform duration-200 group-hover:translate-x-0.5" />
                </Link>
                <Link
                  href="/login"
                  className={cn(
                    buttonVariants({ variant: "outline", size: "xl" }),
                    "bg-card/60 backdrop-blur"
                  )}
                >
                  Log in
                </Link>
              </div>
              <p className="mt-6 font-mono text-muted-foreground text-xs uppercase tracking-widest">
                No credit card · No plaintext · No compromises
              </p>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
