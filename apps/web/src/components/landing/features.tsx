"use client";

import type { Icon } from "@tabler/icons-react";
import {
  IconDeviceMobileCheck,
  IconFolders,
  IconHistory,
  IconLock,
  IconRefresh,
  IconShieldLock,
} from "@tabler/icons-react";

import { cn } from "@/lib/cn";

import { Reveal } from "@/components/landing/reveal";
import { SectionHeading } from "@/components/landing/section-heading";

type Feature = {
  icon: Icon;
  title: string;
  description: string;
  large?: boolean;
};

const features: Feature[] = [
  {
    icon: IconShieldLock,
    title: "Zero-knowledge architecture",
    description:
      "Your master password never leaves your device. Keys are derived locally with 600k PBKDF2 iterations, so only you can ever decrypt your vault.",
    large: true,
  },
  {
    icon: IconLock,
    title: "AES-256-GCM encryption",
    description:
      "Every item sealed with authenticated encryption — confidentiality and tamper detection in one primitive.",
    large: true,
  },
  {
    icon: IconDeviceMobileCheck,
    title: "Two-factor authentication",
    description:
      "TOTP authenticators and hardware keys, plus one-time recovery codes for emergencies.",
  },
  {
    icon: IconFolders,
    title: "Encrypted folders",
    description: "Folder names are encrypted too. Structure is yours alone — not metadata to mine.",
  },
  {
    icon: IconHistory,
    title: "Full audit trail",
    description:
      "Append-only log of sign-ins and vault activity. Know everything that touches you.",
  },
  {
    icon: IconRefresh,
    title: "Session control",
    description:
      "Rotating refresh tokens with device context. Revoke any session instantly, from anywhere.",
  },
];

export function Features() {
  function handleSpotlight(event: React.PointerEvent<HTMLElement>) {
    const node = event.currentTarget;
    const rect = node.getBoundingClientRect();
    node.style.setProperty("--spot-x", `${event.clientX - rect.left}px`);
    node.style.setProperty("--spot-y", `${event.clientY - rect.top}px`);
  }

  return (
    <section id="features" className="relative border-border/60 border-t bg-void">
      <div className="mx-auto w-full max-w-6xl px-4 py-20 sm:px-6 lg:py-28">
        <SectionHeading
          eyebrow="Foundation"
          title="Security isn't a feature. It's the foundation."
          description="Every layer is built around one principle: if we can't see your data, neither can anyone who breaches us."
        />

        <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((feature, index) => (
            <Reveal
              key={feature.title}
              delay={(index % 4) * 80}
              className={cn(feature.large && "sm:col-span-2 lg:col-span-2")}
            >
              <article
                className="group relative h-full overflow-hidden rounded-2xl border border-border bg-card/70 p-6 backdrop-blur transition-all duration-300 hover:-translate-y-1 hover:border-horizon/40 hover:shadow-[0_8px_40px_-12px_var(--color-horizon)]"
                onPointerMove={handleSpotlight}
              >
                <div
                  aria-hidden
                  className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                  style={{
                    background:
                      "radial-gradient(240px circle at var(--spot-x, 50%) var(--spot-y, 50%), var(--color-horizon)/12%, transparent 70%)",
                  }}
                />
                <span className="relative flex size-11 items-center justify-center rounded-lg border border-horizon/20 bg-muted transition-colors duration-300 group-hover:border-horizon/40">
                  <feature.icon className="size-5.5 text-foreground" />
                </span>
                <h3 className="relative mt-5 font-semibold text-lg tracking-tight">
                  {feature.title}
                </h3>
                <p className="relative mt-2 text-muted-foreground text-sm leading-relaxed">
                  {feature.description}
                </p>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
