"use client";

import { motion, type Variants } from "motion/react";

import { IconCheck, IconServerOff } from "@tabler/icons-react";

import { GradientText } from "@/components/motion/gradient-text";
import { Reveal } from "@/components/motion/reveal";
import { StaggerContainer, StaggerItem } from "@/components/motion/stagger";

const guarantees = [
  "Master password never transmitted or stored",
  "Encryption keys derived and held only on your device",
  "Argon2id key derivation with OWASP-aligned parameters",
  "Authenticated encryption (AES-256-GCM) for every vault item",
  "Rotating refresh tokens with per-session revocation",
  "Append-only audit log for every security-relevant event",
];

const checkVariants: Variants = {
  hidden: { opacity: 0, scale: 0.4 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: { duration: 0.4, delay: 0.15, ease: [0.21, 0.47, 0.32, 0.98] },
  },
};

export function Security() {
  return (
    <section id="security" className="border-primary/10 border-t">
      <div className="mx-auto grid w-full max-w-6xl items-center gap-12 px-4 py-20 sm:px-6 lg:grid-cols-2 lg:py-28">
        <Reveal direction="left">
          <span className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-3 py-1 font-medium text-foreground/80 text-xs">
            <IconServerOff className="size-3.5 text-primary" />
            Trust nothing, verify everything
          </span>
          <h2 className="mt-6 text-balance font-heading font-semibold text-3xl tracking-tight sm:text-4xl">
            A breach of our servers <GradientText>exposes nothing</GradientText>.
          </h2>
          <p className="mt-4 max-w-lg text-pretty text-lg text-muted-foreground">
            Zero-knowledge isn't a marketing claim — it's an architecture. With no plaintext and no
            keys on our side, the worst-case scenario for us is a non-event for you.
          </p>
        </Reveal>

        <Reveal direction="right" delay={0.15}>
          <ul className="rounded-2xl border border-border bg-card p-6 shadow-lg shadow-primary/5 sm:p-8">
            <StaggerContainer staggerDelay={0.1}>
              {guarantees.map((guarantee) => (
                <li
                  key={guarantee}
                  className="border-primary/10 border-b last:border-0 first:[&>div]:pt-0 last:[&>div]:pb-0"
                >
                  <StaggerItem className="flex items-start gap-3 py-3.5">
                    <motion.span
                      className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-success/15"
                      variants={checkVariants}
                    >
                      <IconCheck className="size-3.5 text-success" />
                    </motion.span>
                    <span className="text-sm leading-relaxed">{guarantee}</span>
                  </StaggerItem>
                </li>
              ))}
            </StaggerContainer>
          </ul>
        </Reveal>
      </div>
    </section>
  );
}
