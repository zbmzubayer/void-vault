"use client";

import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
  type Variants,
} from "motion/react";
import Link from "next/link";

import { IconArrowRight, IconEyeOff, IconKey, IconLock } from "@tabler/icons-react";

import { cn } from "@/lib/cn";

import { AuroraBackground } from "@/components/motion/aurora-background";
import { GradientText } from "@/components/motion/gradient-text";
import { staggerItemVariants } from "@/components/motion/stagger";
import { buttonVariants } from "@/components/ui/button";

const trustPoints = ["AES-256-GCM", "Argon2id", "Zero-knowledge"];

const heroContainerVariants: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.1, delayChildren: 0.1 } },
};

export function Hero() {
  const reduceMotion = useReducedMotion();

  return (
    <section className="relative overflow-hidden">
      <AuroraBackground />

      <div className="relative mx-auto grid w-full max-w-6xl items-center gap-16 px-4 py-20 sm:px-6 lg:grid-cols-[1.1fr_1fr] lg:py-28">
        <motion.div
          className="flex flex-col items-start gap-6"
          initial={reduceMotion ? false : "hidden"}
          animate="visible"
          variants={heroContainerVariants}
        >
          <motion.span
            className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-3 py-1 font-medium text-foreground/80 text-xs"
            variants={staggerItemVariants}
          >
            <IconLock className="size-3.5 text-primary" />
            Zero-knowledge by design
          </motion.span>

          <motion.h1
            className="text-balance font-heading font-semibold text-4xl tracking-tight sm:text-5xl lg:text-6xl"
            variants={staggerItemVariants}
          >
            Your secrets,{" "}
            <GradientText shimmer>encrypted before they ever leave your device</GradientText>.
          </motion.h1>

          <motion.p
            className="max-w-xl text-pretty text-lg text-muted-foreground"
            variants={staggerItemVariants}
          >
            Void Vault is a password manager where encryption happens entirely in your browser. Our
            servers only ever store ciphertext — we couldn't read your vault even if we wanted to.
          </motion.p>

          <motion.div className="flex flex-wrap items-center gap-3" variants={staggerItemVariants}>
            <Link
              href="/register"
              className={cn(buttonVariants({ size: "xl" }), "shadow-lg shadow-primary/25")}
            >
              Create your vault
              <IconArrowRight />
            </Link>
            <Link
              href="#how-it-works"
              className={cn(buttonVariants({ variant: "outline", size: "xl" }))}
            >
              How it works
            </Link>
          </motion.div>

          <motion.ul
            className="flex flex-wrap items-center gap-x-6 gap-y-2 text-muted-foreground text-sm"
            variants={staggerItemVariants}
          >
            {trustPoints.map((point) => (
              <li key={point} className="flex items-center gap-2">
                <IconKey className="size-4 text-primary" />
                {point}
              </li>
            ))}
          </motion.ul>
        </motion.div>

        <VaultItemPreview />
      </div>
    </section>
  );
}

function VaultItemPreview() {
  const reduceMotion = useReducedMotion();
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const rotateX = useSpring(useTransform(pointerY, [-0.5, 0.5], [7, -7]), {
    stiffness: 150,
    damping: 20,
  });
  const rotateY = useSpring(useTransform(pointerX, [-0.5, 0.5], [-7, 7]), {
    stiffness: 150,
    damping: 20,
  });

  function handleMouseMove(event: React.MouseEvent<HTMLDivElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    pointerX.set((event.clientX - rect.left) / rect.width - 0.5);
    pointerY.set((event.clientY - rect.top) / rect.height - 0.5);
  }

  function handleMouseLeave() {
    pointerX.set(0);
    pointerY.set(0);
  }

  return (
    <div className="relative" style={{ perspective: 1200 }}>
      <div
        aria-hidden
        className="absolute -inset-6 -z-10 rounded-[2.5rem] bg-[radial-gradient(50%_50%_at_50%_50%,var(--color-primary)/25%,transparent)] blur-2xl"
      />
      <div
        aria-hidden
        className="absolute -inset-16 -z-20 animate-glow-pulse rounded-full bg-[radial-gradient(40%_40%_at_60%_40%,var(--color-primary)/12%,transparent)] blur-3xl"
      />

      <motion.div
        animate={reduceMotion ? undefined : { y: [0, -8, 0] }}
        transition={reduceMotion ? undefined : { duration: 6, repeat: Infinity, ease: "easeInOut" }}
        style={reduceMotion ? undefined : { rotateX, rotateY, transformStyle: "preserve-3d" }}
        onMouseLeave={handleMouseLeave}
        onMouseMove={handleMouseMove}
      >
        <div className="rounded-2xl border border-border bg-card/90 p-6 shadow-2xl shadow-primary/10 backdrop-blur-sm">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="flex size-10 items-center justify-center rounded-lg bg-primary/10">
                <IconEyeOff className="size-5 text-primary" />
              </span>
              <div>
                <p className="font-medium text-sm">What the server sees</p>
                <p className="text-muted-foreground text-xs">Nothing readable. Ever.</p>
              </div>
            </div>
            <span className="animate-glow-pulse rounded-full bg-success/15 px-2.5 py-1 font-medium text-success text-xs ring-1 ring-success/30">
              Encrypted
            </span>
          </div>

          <div className="mt-6 space-y-4 font-mono text-xs">
            <div>
              <p className="mb-1.5 text-muted-foreground">encryptedTitle</p>
              <p className="break-all rounded-lg border border-border/60 bg-muted px-3 py-2">
                U2FsdGVkX1+9vQm…r7Fz0aQ=
              </p>
            </div>
            <div>
              <p className="mb-1.5 text-muted-foreground">encryptedData</p>
              <p className="break-all rounded-lg border border-border/60 bg-muted px-3 py-2">
                m9W3kF…c2V0aWQgYSBzZWNyZXQgaXMgbm8=…8fL2xP
              </p>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="mb-1.5 text-muted-foreground">iv</p>
                <p className="truncate rounded-lg border border-border/60 bg-muted px-3 py-2">
                  a1b2c3d4e5f6…
                </p>
              </div>
              <div>
                <p className="mb-1.5 text-muted-foreground">authTag</p>
                <p className="truncate rounded-lg border border-border/60 bg-muted px-3 py-2">
                  f6e5d4c3b2a1…
                </p>
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
