import Link from "next/link";

import { IconArrowRight } from "@tabler/icons-react";

import { cn } from "@/lib/cn";

import { AuroraBackground } from "@/components/motion/aurora-background";
import { GradientText } from "@/components/motion/gradient-text";
import { Reveal } from "@/components/motion/reveal";
import { buttonVariants } from "@/components/ui/button";

export function Cta() {
  return (
    <section className="border-primary/10 border-t">
      <div className="mx-auto w-full max-w-6xl px-4 py-20 sm:px-6 lg:py-28">
        <Reveal>
          <div className="relative overflow-hidden rounded-3xl border border-border bg-card px-6 py-16 text-center shadow-2xl shadow-primary/10 ring-1 ring-primary/30 sm:px-16">
            <AuroraBackground />
            <div className="relative mx-auto max-w-2xl">
              <h2 className="text-balance font-heading font-semibold text-3xl tracking-tight sm:text-4xl">
                Take back <GradientText shimmer>control of your credentials</GradientText>.
              </h2>
              <p className="mt-4 text-pretty text-lg text-muted-foreground">
                Create your vault in under a minute. Your master password is the only key — and it
                stays with you.
              </p>
              <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                <Link
                  href="/register"
                  className={cn(buttonVariants({ size: "xl" }), "shadow-lg shadow-primary/25")}
                >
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
        </Reveal>
      </div>
    </section>
  );
}
