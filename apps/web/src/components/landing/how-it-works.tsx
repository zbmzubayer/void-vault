"use client";

import { useEffect, useRef, useState } from "react";

import type { Icon } from "@tabler/icons-react";
import { IconCloudLock, IconKey, IconLockSquareRounded } from "@tabler/icons-react";

import { cn } from "@/lib/cn";

import { Reveal } from "@/components/landing/reveal";
import { SectionHeading } from "@/components/landing/section-heading";

type Step = {
  icon: Icon;
  title: string;
  description: string;
  code: string;
};

const steps: Step[] = [
  {
    icon: IconKey,
    title: "Derive your key locally",
    description:
      "Your master password is stretched into an encryption key with PBKDF2 right in your browser. Never transmitted, never stored.",
    code: "masterKey = PBKDF2(pw, salt, 600k)",
  },
  {
    icon: IconLockSquareRounded,
    title: "Encrypt on your device",
    description:
      "Each item is sealed with AES-256-GCM before sync. Titles, passwords, notes — ciphertext before network.",
    code: "cipher = AES-GCM(vaultKey, item)",
  },
  {
    icon: IconCloudLock,
    title: "Sync ciphertext only",
    description:
      "Servers store blobs, IVs, auth tags. Even with full DB access, an attacker gets unreadable noise.",
    code: "server.save(iv + blob + tag)",
  },
];

export function HowItWorks() {
  const [active, setActive] = useState(0);
  const refs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const index = refs.current.indexOf(entry.target as HTMLDivElement);
            if (index >= 0) setActive(index);
          }
        }
      },
      { threshold: 0.5, rootMargin: "-20% 0px -40% 0px" }
    );
    for (const node of refs.current) {
      if (node) observer.observe(node);
    }
    return () => observer.disconnect();
  }, []);

  return (
    <section id="how-it-works" className="relative border-border/60 border-t">
      <div className="mx-auto w-full max-w-6xl px-4 py-20 sm:px-6 lg:py-28">
        <SectionHeading
          eyebrow="Protocol"
          title="How zero-knowledge works"
          description="Three steps stand between your secrets and everyone else — including us."
        />

        <ol className="mt-14 grid gap-6 md:grid-cols-3">
          {steps.map((step, index) => {
            const isActive = index <= active;
            return (
              <Reveal as="li" key={step.title} delay={index * 100} className="relative h-full">
                <div
                  ref={(node) => {
                    refs.current[index] = node;
                  }}
                  className={cn(
                    "relative flex h-full flex-col items-start gap-4 rounded-2xl border p-6 transition-all duration-500",
                    isActive
                      ? "border-horizon/40 bg-card/80 shadow-[0_0_32px_-12px_var(--color-horizon)]"
                      : "border-border bg-card/60"
                  )}
                >
                  <div className="flex w-full items-center justify-between">
                    <span
                      className={cn(
                        "flex size-12 items-center justify-center rounded-xl border transition-colors duration-500",
                        isActive ? "border-horizon/40 bg-muted" : "border-border bg-card"
                      )}
                    >
                      <step.icon className="size-6 text-foreground" />
                    </span>
                    <span className="font-mono text-muted-foreground text-sm">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                  </div>
                  <h3 className="font-semibold text-lg tracking-tight">{step.title}</h3>
                  <p className="text-muted-foreground text-sm leading-relaxed">
                    {step.description}
                  </p>
                  <code className="mt-auto w-full truncate rounded-lg border border-border bg-void-deep px-3 py-2 font-mono text-nebula text-xs">
                    {step.code}
                  </code>
                </div>
              </Reveal>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
