"use client";

import { motion } from "motion/react";
import Link from "next/link";

import { IconArrowRight, IconKey, IconLock } from "@tabler/icons-react";

import { cn } from "@/lib/cn";

import { EncryptionVisualizer } from "@/components/landing/encryption-visualizer";
import { VoidField } from "@/components/landing/void-field";
import { buttonVariants } from "@/components/ui/button";

const trustPoints = [
  { value: "600k", label: "PBKDF2 iterations" },
  { value: "256-bit", label: "AES-GCM vault key" },
  { value: "0", label: "plaintext on servers" },
];

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.09, delayChildren: 0.1 } },
};

const item = {
  hidden: { opacity: 0, y: 22 },
  show: { opacity: 1, y: 0, transition: { duration: 0.65, ease: [0.22, 1, 0.36, 1] as const } },
};

export function Hero() {
  return (
    <section className="dark relative overflow-hidden bg-void-gradient text-foreground">
      <VoidField density={130} />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_50%_at_50%_0%,var(--color-horizon)/12%,transparent)]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-horizon/50 to-transparent"
      />

      <div className="relative mx-auto grid w-full max-w-6xl items-center gap-14 px-4 py-20 sm:px-6 lg:grid-cols-[1.05fr_1fr] lg:py-28">
        <motion.div
          variants={container}
          initial="hidden"
          animate="show"
          className="flex flex-col items-start gap-6"
        >
          <motion.span
            variants={item}
            className="inline-flex items-center gap-2 rounded-full border border-border bg-card/60 px-3 py-1 font-medium text-muted-foreground text-xs backdrop-blur"
          >
            <IconLock className="size-3.5 text-horizon" />
            Zero-knowledge by design
            <span aria-hidden className="size-1.5 animate-twinkle rounded-full bg-nebula" />
          </motion.span>

          <motion.h1
            variants={item}
            className="text-balance font-semibold text-4xl tracking-tight sm:text-5xl lg:text-6xl"
          >
            Your secrets fall into the{" "}
            <span className="bg-[linear-gradient(100deg,var(--color-horizon),var(--color-nebula))] bg-clip-text text-transparent">
              void
            </span>{" "}
            — encrypted before they leave you.
          </motion.h1>

          <motion.p variants={item} className="max-w-xl text-pretty text-lg text-muted-foreground">
            Void Vault encrypts everything in your browser. Our servers only ever store ciphertext —
            we couldn&apos;t read your vault even if we wanted to.
          </motion.p>

          <motion.div variants={item} className="flex flex-wrap items-center gap-3">
            <Link
              href="/register"
              className={cn(
                buttonVariants({ size: "xl" }),
                "group border-glow bg-primary shadow-lg transition-transform duration-200 hover:-translate-y-0.5"
              )}
            >
              Create your vault
              <IconArrowRight className="transition-transform duration-200 group-hover:translate-x-0.5" />
            </Link>
            <Link
              href="#how-it-works"
              className={cn(
                buttonVariants({ variant: "outline", size: "xl" }),
                "bg-card/60 backdrop-blur hover:bg-card"
              )}
            >
              How it works
            </Link>
          </motion.div>

          <motion.dl variants={item} className="grid w-full max-w-md grid-cols-3 gap-3 pt-2">
            {trustPoints.map((point) => (
              <div
                key={point.label}
                className="flex flex-col rounded-xl border border-border bg-card/60 px-3 py-2.5 backdrop-blur"
              >
                <dt className="order-2 mt-1 block text-muted-foreground text-xs">{point.label}</dt>
                <dd className="font-mono font-semibold text-base text-foreground">
                  <IconKey className="mr-1 inline size-3.5 text-horizon" aria-hidden />
                  {point.value}
                </dd>
              </div>
            ))}
          </motion.dl>
        </motion.div>

        <EncryptionVisualizer className="motion-safe:animate-float-slow" />
      </div>
    </section>
  );
}
