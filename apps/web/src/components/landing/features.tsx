import type { Icon } from "@tabler/icons-react";
import {
  IconDeviceMobileCheck,
  IconFolders,
  IconHistory,
  IconLock,
  IconRefresh,
  IconShieldLock,
} from "@tabler/icons-react";

import { GlowCard } from "@/components/motion/glow-card";
import { Reveal } from "@/components/motion/reveal";
import { StaggerContainer, StaggerItem } from "@/components/motion/stagger";

type Feature = {
  icon: Icon;
  title: string;
  description: string;
};

const features: Feature[] = [
  {
    icon: IconShieldLock,
    title: "Zero-knowledge architecture",
    description:
      "Your master password never leaves your device. Keys are derived locally, so only you can ever decrypt your vault.",
  },
  {
    icon: IconLock,
    title: "AES-256-GCM encryption",
    description:
      "Every vault item is sealed with authenticated encryption — confidentiality and tamper detection in a single primitive.",
  },
  {
    icon: IconDeviceMobileCheck,
    title: "Two-factor authentication",
    description:
      "Protect your account with TOTP authenticators and hardware keys, plus one-time recovery codes for emergencies.",
  },
  {
    icon: IconFolders,
    title: "Organized, encrypted folders",
    description:
      "Group logins into folders whose names are encrypted too. Structure is yours alone — not metadata we can mine.",
  },
  {
    icon: IconHistory,
    title: "Full audit trail",
    description:
      "An append-only log of sign-ins and vault activity keeps you informed about everything that touches your account.",
  },
  {
    icon: IconRefresh,
    title: "Session control",
    description:
      "Refresh-token rotation with device context lets you see active sessions and revoke access from anywhere, instantly.",
  },
];

export function Features() {
  return (
    <section id="features" className="border-primary/10 border-t">
      <div className="mx-auto w-full max-w-6xl px-4 py-20 sm:px-6 lg:py-28">
        <Reveal className="mx-auto max-w-2xl text-center">
          <h2 className="text-balance font-heading font-semibold text-3xl tracking-tight sm:text-4xl">
            Security isn't a feature. It's the foundation.
          </h2>
          <p className="mt-4 text-pretty text-lg text-muted-foreground">
            Every layer of Void Vault is built around one principle: if we can't see your data,
            neither can anyone who breaches us.
          </p>
        </Reveal>

        <StaggerContainer className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((feature) => (
            <StaggerItem key={feature.title}>
              <GlowCard className="h-full rounded-2xl border border-border bg-card transition-[border-color,transform] duration-300 hover:-translate-y-1 hover:border-primary/40">
                <article className="h-full p-6">
                  <span className="flex size-11 items-center justify-center rounded-lg bg-primary/10">
                    <feature.icon className="size-5.5 text-primary" />
                  </span>
                  <h3 className="mt-5 font-heading font-semibold text-lg tracking-tight">
                    {feature.title}
                  </h3>
                  <p className="mt-2 text-muted-foreground text-sm leading-relaxed">
                    {feature.description}
                  </p>
                </article>
              </GlowCard>
            </StaggerItem>
          ))}
        </StaggerContainer>
      </div>
    </section>
  );
}
