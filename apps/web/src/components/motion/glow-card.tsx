"use client";

import { cn } from "@/lib/cn";

type GlowCardProps = {
  className?: string;
  children: React.ReactNode;
};

function GlowCard({ className, children }: GlowCardProps) {
  function handleMouseMove(event: React.MouseEvent<HTMLDivElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    event.currentTarget.style.setProperty("--mouse-x", `${event.clientX - rect.left}px`);
    event.currentTarget.style.setProperty("--mouse-y", `${event.clientY - rect.top}px`);
  }

  return (
    <div
      data-slot="glow-card"
      className={cn("group/glow-card relative overflow-hidden", className)}
      onMouseMove={handleMouseMove}
    >
      <div
        aria-hidden
        data-slot="glow-card-spotlight"
        className="pointer-events-none absolute inset-0 rounded-[inherit] opacity-0 transition-opacity duration-500 group-hover/glow-card:opacity-100"
        style={{
          background:
            "radial-gradient(320px circle at var(--mouse-x, 50%) var(--mouse-y, 50%), oklch(0.75 0.17 162 / 14%), transparent 70%)",
        }}
      />
      <div data-slot="glow-card-content" className="relative">
        {children}
      </div>
    </div>
  );
}

export type { GlowCardProps };
export { GlowCard };
