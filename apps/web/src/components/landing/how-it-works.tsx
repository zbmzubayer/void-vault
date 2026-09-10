import type { Icon } from "@tabler/icons-react";
import { IconCloudLock, IconKey, IconLockSquareRounded } from "@tabler/icons-react";

import { Reveal } from "@/components/motion/reveal";

type Step = {
  icon: Icon;
  title: string;
  description: string;
};

const steps: Step[] = [
  {
    icon: IconKey,
    title: "Derive your key locally",
    description:
      "Your master password is stretched into an encryption key with Argon2id — right in your browser. It is never transmitted or stored.",
  },
  {
    icon: IconLockSquareRounded,
    title: "Encrypt on your device",
    description:
      "Each vault item is sealed with AES-256-GCM before sync. Titles, passwords, notes — all ciphertext before they hit the network.",
  },
  {
    icon: IconCloudLock,
    title: "Sync ciphertext only",
    description:
      "Our servers store encrypted blobs, IVs, and auth tags. Even with full database access, an attacker gets unreadable noise.",
  },
];

export function HowItWorks() {
  return (
    <section id="how-it-works" className="border-primary/10 border-t">
      <div className="mx-auto w-full max-w-6xl px-4 py-20 sm:px-6 lg:py-28">
        <Reveal className="mx-auto max-w-2xl text-center">
          <h2 className="text-balance font-heading font-semibold text-3xl tracking-tight sm:text-4xl">
            How zero-knowledge works
          </h2>
          <p className="mt-4 text-pretty text-lg text-muted-foreground">
            Three steps stand between your secrets and everyone else — including us.
          </p>
        </Reveal>

        <ol className="relative mt-14 grid gap-10 md:grid-cols-3">
          <div
            aria-hidden
            className="absolute top-6 right-[20%] left-[20%] hidden h-px bg-[repeating-linear-gradient(90deg,var(--color-primary)/35%_0_8px,transparent_8px_16px)] [mask-image:linear-gradient(90deg,transparent,black_15%,black_85%,transparent)] md:block"
          />
          {steps.map((step, index) => (
            <li key={step.title}>
              <Reveal className="relative flex flex-col items-start gap-4" delay={index * 0.12}>
                <div className="flex items-center gap-4">
                  <span className="flex size-12 items-center justify-center rounded-xl border border-primary/20 bg-card shadow-md shadow-primary/10">
                    <step.icon className="size-6 text-primary" />
                  </span>
                  <span className="font-medium font-mono text-primary text-sm">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                </div>
                <h3 className="font-heading font-semibold text-lg tracking-tight">{step.title}</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">{step.description}</p>
              </Reveal>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
