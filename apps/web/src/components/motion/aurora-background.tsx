import { cn } from "@/lib/cn";

type AuroraBackgroundProps = {
  className?: string;
};

function AuroraBackground({ className }: AuroraBackgroundProps) {
  return (
    <div
      aria-hidden
      data-slot="aurora-background"
      className={cn("pointer-events-none absolute inset-0 overflow-hidden", className)}
    >
      <div
        data-slot="aurora-blob"
        className="absolute -top-1/4 -left-1/4 size-[60rem] animate-aurora-drift rounded-full blur-3xl"
        style={{
          background: "radial-gradient(circle, oklch(0.75 0.17 162 / 22%) 0%, transparent 65%)",
        }}
      />
      <div
        data-slot="aurora-blob"
        className="absolute -right-[15%] -bottom-1/4 size-[55rem] animate-aurora-drift-slow rounded-full blur-3xl"
        style={{
          background: "radial-gradient(circle, oklch(0.7 0.14 185 / 18%) 0%, transparent 65%)",
        }}
      />
      <div
        data-slot="aurora-blob"
        className="absolute top-1/3 left-1/3 size-[40rem] animate-aurora-drift rounded-full opacity-70 blur-3xl"
        style={{
          background: "radial-gradient(circle, oklch(0.72 0.16 150 / 14%) 0%, transparent 60%)",
          animationDelay: "-12s",
        }}
      />
      <div
        data-slot="aurora-grid"
        className="absolute inset-0"
        style={{
          backgroundImage:
            "linear-gradient(oklch(0.75 0.17 162 / 5%) 1px, transparent 1px), linear-gradient(90deg, oklch(0.75 0.17 162 / 5%) 1px, transparent 1px)",
          backgroundSize: "64px 64px",
          maskImage: "radial-gradient(ellipse 80% 60% at 50% 40%, black 30%, transparent 75%)",
          WebkitMaskImage:
            "radial-gradient(ellipse 80% 60% at 50% 40%, black 30%, transparent 75%)",
        }}
      />
    </div>
  );
}

export type { AuroraBackgroundProps };
export { AuroraBackground };
