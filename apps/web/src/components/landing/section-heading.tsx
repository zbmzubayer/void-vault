import { cn } from "@/lib/cn";

import { Reveal } from "@/components/landing/reveal";

type SectionHeadingProps = {
  eyebrow: string;
  title: string;
  description?: string;
  align?: "center" | "left";
  className?: string;
};

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "center",
  className,
}: SectionHeadingProps) {
  return (
    <Reveal
      className={cn(
        "flex flex-col gap-4",
        align === "center" ? "mx-auto max-w-2xl text-center" : "max-w-2xl text-left",
        className
      )}
    >
      <span
        className={cn(
          "inline-flex items-center gap-2 rounded-full border border-border bg-muted/50 px-3 py-1 font-medium font-mono text-muted-foreground text-xs uppercase tracking-widest",
          align === "center" && "mx-auto"
        )}
      >
        <span aria-hidden className="size-1.5 animate-pulse-glow rounded-full bg-horizon" />
        {eyebrow}
      </span>
      <h2 className="text-balance font-semibold text-3xl tracking-tight sm:text-4xl">{title}</h2>
      {description ? (
        <p className="text-pretty text-lg text-muted-foreground">{description}</p>
      ) : null}
    </Reveal>
  );
}
