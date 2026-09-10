"use client";

import { useEffect, useState } from "react";

import { cn } from "@/lib/cn";

const LINES = [
  { text: "$ void-vault init --zero-knowledge", tone: "dim" },
  { text: "✓ masterKey = PBKDF2(password, salt, 600k)", tone: "ok" },
  { text: "✓ authVerifier → server · password never leaves", tone: "ok" },
  { text: "✓ vaultKey = random(256-bit) wrapped with KEK", tone: "accent" },
  { text: '✓ cipher = AES-GCM(vaultKey, "github.com")', tone: "accent" },
  { text: "→ syncing iv + blob + tag … done", tone: "dim" },
  { text: "🔒 server sees: m9W3…8fL2 — nothing readable", tone: "success" },
] as const;

export function AuthTerminal({ className }: { className?: string }) {
  const [count, setCount] = useState<number>(LINES.length);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setCount(LINES.length);
      return;
    }
    let i = 0;
    let interval = 0;
    let timeout = 0;
    function play() {
      setCount(0);
      i = 0;
      interval = window.setInterval(() => {
        i += 1;
        if (i >= LINES.length) {
          window.clearInterval(interval);
          setCount(LINES.length);
          // Hold the full output, then replay from the top.
          timeout = window.setTimeout(play, 6000);
          return;
        }
        setCount(i + 1);
      }, 520);
    }
    play();
    return () => {
      window.clearInterval(interval);
      window.clearTimeout(timeout);
    };
  }, []);

  return (
    <div
      aria-hidden
      className={cn(
        "overflow-hidden rounded-2xl border border-border bg-void-deep/80 font-mono text-xs leading-relaxed backdrop-blur",
        className
      )}
    >
      <div className="flex items-center gap-1.5 border-border border-b px-4 py-2.5">
        <span className="size-2.5 rounded-full bg-danger/70" />
        <span className="size-2.5 rounded-full bg-warning/70" />
        <span className="size-2.5 rounded-full bg-success/70" />
        <span className="ml-2 text-muted-foreground">void — key ceremony</span>
      </div>
      <ul className="space-y-1.5 p-4">
        {LINES.slice(0, count).map((line) => (
          <li
            key={line.text}
            className={cn(
              "truncate",
              line.tone === "dim" && "text-muted-foreground",
              line.tone === "ok" && "text-foreground",
              line.tone === "accent" && "text-nebula",
              line.tone === "success" && "text-success"
            )}
          >
            {line.text}
          </li>
        ))}
        <li className="flex items-center gap-1 text-muted-foreground">
          <span className="inline-block h-3.5 w-1.5 animate-blink bg-horizon" />
        </li>
      </ul>
      <p className="sr-only">
        Your master password is stretched locally, a vault key is wrapped, and only ciphertext is
        synced.
      </p>
    </div>
  );
}
