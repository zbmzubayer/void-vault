import type { Icon } from "@tabler/icons-react";
import { IconCloudLock, IconKey, IconLockSquareRounded } from "@tabler/icons-react";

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
    <section id="how-it-works" className="border-border/60 border-t">
      <div className="mx-auto w-full max-w-6xl px-4 py-20 sm:px-6 lg:py-28">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-balance font-semibold text-3xl tracking-tight sm:text-4xl">
            How zero-knowledge works
          </h2>
          <p className="mt-4 text-pretty text-lg text-muted-foreground">
            Three steps stand between your secrets and everyone else — including us.
          </p>
        </div>

        <ol className="mt-14 grid gap-10 md:grid-cols-3">
          {steps.map((step, index) => (
            <li key={step.title} className="relative flex flex-col items-start gap-4">
              <div className="flex items-center gap-4">
                <span className="flex size-12 items-center justify-center rounded-xl border border-border bg-card">
                  <step.icon className="size-6 text-foreground" />
                </span>
                <span className="font-mono text-muted-foreground text-sm">
                  {String(index + 1).padStart(2, "0")}
                </span>
              </div>
              <h3 className="font-semibold text-lg tracking-tight">{step.title}</h3>
              <p className="text-muted-foreground text-sm leading-relaxed">{step.description}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
