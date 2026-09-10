"use client";

import { motion } from "motion/react";
import { useEffect, useRef, useState } from "react";

import { IconEyeOff } from "@tabler/icons-react";

import { cn } from "@/lib/cn";

const B64 = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/=";

function pseudoCipher(seed: string, length: number): string {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  let out = "";
  for (let i = 0; i < length; i++) {
    h = Math.imul(h ^ (h >>> 13), 16777619);
    out += B64[Math.abs(h) % B64.length];
  }
  return out;
}

function useScrambled(value: string, length: number) {
  const [display, setDisplay] = useState(() => pseudoCipher(value || "void", length));

  useEffect(() => {
    const target = pseudoCipher(value || "void", length);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setDisplay(target);
      return;
    }
    const steps = 8;
    let step = 0;
    const id = window.setInterval(() => {
      step += 1;
      if (step >= steps) {
        setDisplay(target);
        window.clearInterval(id);
        return;
      }
      let s = "";
      for (let i = 0; i < length; i++) {
        s +=
          Math.random() < step / steps
            ? (target[i] ?? "")
            : B64[Math.floor(Math.random() * B64.length)];
      }
      setDisplay(s);
    }, 55);
    return () => window.clearInterval(id);
  }, [value, length]);

  return display;
}

export function EncryptionVisualizer({ className }: { className?: string }) {
  const [plaintext, setPlaintext] = useState("github.com / ada@void");
  const title = useScrambled(`t:${plaintext}`, 22);
  const data = useScrambled(`d:${plaintext}`, 48);
  const iv = useScrambled(`i:${plaintext}`, 12);
  const tag = useScrambled(`a:${plaintext}`, 12);
  const cardRef = useRef<HTMLDivElement | null>(null);

  function handlePointerMove(event: React.PointerEvent) {
    const node = cardRef.current;
    if (!node) return;
    const rect = node.getBoundingClientRect();
    const rx = ((event.clientY - rect.top) / rect.height - 0.5) * -7;
    const ry = ((event.clientX - rect.left) / rect.width - 0.5) * 9;
    node.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg)`;
  }

  function handlePointerLeave() {
    const node = cardRef.current;
    if (node) node.style.transform = "perspective(900px) rotateX(0deg) rotateY(0deg)";
  }

  return (
    <div className={cn("relative", className)}>
      <div
        aria-hidden
        className="absolute -inset-4 -z-10 rounded-3xl bg-[radial-gradient(50%_50%_at_50%_50%,var(--color-horizon)/18%,transparent)] blur-2xl"
      />
      <motion.div
        initial={{ opacity: 0, y: 24, scale: 0.98 }}
        whileInView={{ opacity: 1, y: 0, scale: 1 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      >
        <div
          ref={cardRef}
          className="rounded-2xl border border-border bg-card/90 p-6 shadow-xl backdrop-blur transition-transform duration-200 ease-out will-change-transform"
          onPointerMove={handlePointerMove}
          onPointerLeave={handlePointerLeave}
        >
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="flex size-10 items-center justify-center rounded-lg bg-muted">
                <IconEyeOff className="size-5 text-muted-foreground" />
              </span>
              <div>
                <p className="font-medium text-sm">What the server sees</p>
                <p className="text-muted-foreground text-xs">Nothing readable. Ever.</p>
              </div>
            </div>
            <span className="animate-pulse-glow rounded-full bg-success/15 px-2.5 py-1 font-medium text-success text-xs">
              Encrypted
            </span>
          </div>

          <div className="mt-5">
            <label
              htmlFor="void-visualizer-input"
              className="mb-1.5 block font-mono text-muted-foreground text-xs uppercase tracking-widest"
            >
              Try it — type a secret
            </label>
            <input
              id="void-visualizer-input"
              value={plaintext}
              maxLength={48}
              placeholder="e.g. github.com / you@mail"
              autoComplete="off"
              spellCheck={false}
              className="h-9 w-full rounded-lg border border-input bg-void-deep/60 px-2.5 text-foreground text-sm outline-none transition-shadow placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
              onChange={(event) => setPlaintext(event.target.value)}
            />
          </div>

          <div className="mt-4 space-y-4 font-mono text-xs">
            <CipherRow label="encryptedTitle" value={title} />
            <CipherRow label="encryptedData" value={data} />
            <div className="grid grid-cols-2 gap-4">
              <CipherRow label="iv" value={iv} truncate />
              <CipherRow label="authTag" value={tag} truncate />
            </div>
          </div>

          <p className="sr-only">
            Demonstration only. Real encryption happens locally with AES-256-GCM before anything is
            sent.
          </p>
        </div>
      </motion.div>
    </div>
  );
}

function CipherRow({
  label,
  value,
  truncate = false,
}: {
  label: string;
  value: string;
  truncate?: boolean;
}) {
  return (
    <div>
      <p className="mb-1.5 text-muted-foreground">{label}</p>
      <p
        className={cn(
          "select-all rounded-lg border border-border/70 bg-void-deep px-3 py-2 text-nebula",
          truncate ? "truncate" : "break-all"
        )}
      >
        {value}
      </p>
    </div>
  );
}
