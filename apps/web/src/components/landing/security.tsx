"use client";

import { useState } from "react";

import { IconCheck, IconServerOff, IconShieldLock } from "@tabler/icons-react";

import { cn } from "@/lib/cn";

import { Reveal } from "@/components/landing/reveal";
import { SectionHeading } from "@/components/landing/section-heading";

const guarantees = [
  "Master password never transmitted or stored",
  "Encryption keys derived and held only on your device",
  "PBKDF2 with 600k iterations + Argon2id server hardening",
  "Authenticated encryption (AES-256-GCM) for every item",
  "Rotating refresh tokens with per-session revocation",
  "Append-only audit log for every security event",
];

const fakeRows = [
  { label: "production.users", plain: "ada@void · argon2$…", cipher: "a1b2·9f3e·c4d8·77aa" },
  { label: "production.vault_items", plain: "github · hunter2", cipher: "m9W3·kF8x·c2V0·8fL2" },
  { label: "production.sessions", plain: "device · ip · token", cipher: "7d21·ee04·51bc·f00d" },
];

export function Security() {
  const [attacked, setAttacked] = useState(false);

  return (
    <section id="security" className="relative border-border/60 border-t bg-void">
      <div className="mx-auto grid w-full max-w-6xl items-center gap-12 px-4 py-20 sm:px-6 lg:grid-cols-2 lg:py-28">
        <div>
          <SectionHeading
            align="left"
            eyebrow="Threat model"
            title="A breach of our servers exposes nothing."
            description="Zero-knowledge isn't marketing — it's architecture. Worst case for us is a non-event for you. Try it:"
          />
          <Reveal delay={150} className="mt-8">
            <div className="rounded-2xl border border-border bg-card/70 p-5 backdrop-blur">
              <div className="flex items-center justify-between gap-3">
                <p className="flex items-center gap-2 font-mono text-muted-foreground text-xs uppercase tracking-widest">
                  <IconServerOff className="size-4 text-horizon" />
                  breach simulator
                </p>
                <button
                  type="button"
                  aria-pressed={attacked}
                  onClick={() => setAttacked((previous) => !previous)}
                  className={cn(
                    "rounded-lg px-3 py-1.5 font-medium text-xs transition-all duration-200",
                    attacked
                      ? "bg-muted text-muted-foreground hover:text-foreground"
                      : "bg-danger/15 text-danger hover:bg-danger/25"
                  )}
                >
                  {attacked ? "Reset demo" : "Attack our servers"}
                </button>
              </div>
              <ul className="mt-4 space-y-2.5 font-mono text-xs">
                {fakeRows.map((row) => (
                  <li
                    key={row.label}
                    className={cn(
                      "rounded-lg border px-3 py-2.5 transition-all duration-500",
                      attacked ? "border-success/30 bg-success/5" : "border-border bg-void-deep"
                    )}
                  >
                    <p className="text-muted-foreground">{row.label}</p>
                    <p
                      className={cn(
                        "mt-1 truncate transition-all",
                        attacked ? "text-success" : "text-foreground"
                      )}
                    >
                      {attacked ? row.cipher : row.plain}
                    </p>
                  </li>
                ))}
              </ul>
              <p
                aria-live="polite"
                className="mt-3 flex items-center gap-2 text-muted-foreground text-xs"
              >
                <IconShieldLock className="size-3.5 text-success" />
                {attacked
                  ? "Attacker got noise. No keys, no plaintext — nothing to decrypt."
                  : "Simulated plaintext database — press attack to see the zero-knowledge difference."}
              </p>
            </div>
          </Reveal>
        </div>

        <Reveal delay={100}>
          <ul className="rounded-2xl border border-border bg-card/70 p-6 shadow-sm backdrop-blur sm:p-8">
            {guarantees.map((guarantee) => (
              <li
                key={guarantee}
                className="flex items-start gap-3 border-border/60 border-b py-3.5 first:pt-0 last:border-0 last:pb-0"
              >
                <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-success/15">
                  <IconCheck className="size-3.5 text-success" />
                </span>
                <span className="text-sm leading-relaxed">{guarantee}</span>
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </section>
  );
}
