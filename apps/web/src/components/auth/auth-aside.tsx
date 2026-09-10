"use client";

import { motion, useReducedMotion } from "motion/react";
import Link from "next/link";

import { IconCheck, IconShieldLock } from "@tabler/icons-react";

import { GradientText } from "@/components/motion/gradient-text";
import { StaggerContainer, StaggerItem, staggerItemVariants } from "@/components/motion/stagger";

const highlights = [
  "End-to-end encrypted with AES-256-GCM",
  "Keys derived on your device, never on our servers",
  "Two-factor authentication and session control",
];

export function AuthAside() {
  const reduceMotion = useReducedMotion();

  return (
    <StaggerContainer
      staggerDelay={0.12}
      delayChildren={0.15}
      className="relative flex flex-1 flex-col justify-between"
    >
      <StaggerItem>
        <Link href="/" className="flex items-center gap-2.5 font-semibold tracking-tight">
          <span className="relative">
            <span
              aria-hidden
              className="absolute -inset-1.5 animate-glow-pulse rounded-xl bg-primary/40 blur-md"
            />
            <motion.span
              className="relative flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground"
              animate={reduceMotion ? undefined : { y: [0, -3, 0] }}
              transition={{ duration: 4, repeat: Number.POSITIVE_INFINITY, ease: "easeInOut" }}
            >
              <IconShieldLock className="size-5" />
            </motion.span>
          </span>
          <span>Void Vault</span>
        </Link>
      </StaggerItem>

      <StaggerItem className="flex flex-col gap-8">
        <h2 className="max-w-md text-balance font-semibold text-3xl tracking-tight xl:text-4xl">
          Your vault. <GradientText shimmer>Your keys.</GradientText> Nothing else.
        </h2>
        <motion.ul
          className="flex flex-col gap-3"
          variants={{ hidden: {}, visible: { transition: { staggerChildren: 0.08 } } }}
        >
          {highlights.map((highlight) => (
            <motion.li
              key={highlight}
              variants={staggerItemVariants}
              className="flex items-center gap-3 text-muted-foreground text-sm"
            >
              <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-success/15">
                <IconCheck className="size-3.5 text-success" />
              </span>
              {highlight}
            </motion.li>
          ))}
        </motion.ul>
      </StaggerItem>

      <StaggerItem>
        <p className="text-muted-foreground text-sm">
          Zero-knowledge by design — we couldn't read your vault even if we wanted to.
        </p>
      </StaggerItem>
    </StaggerContainer>
  );
}
