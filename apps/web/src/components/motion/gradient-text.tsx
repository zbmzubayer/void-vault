import { cn } from "@/lib/cn";

type GradientTextProps = {
  shimmer?: boolean;
  className?: string;
  children: React.ReactNode;
};

function GradientText({ shimmer = false, className, children }: GradientTextProps) {
  return (
    <span
      data-slot="gradient-text"
      className={cn(
        "bg-gradient-to-r from-emerald-300 via-primary to-teal-300 bg-clip-text text-transparent",
        shimmer && "animate-shimmer bg-[size:200%_auto]",
        className
      )}
    >
      {children}
    </span>
  );
}

export type { GradientTextProps };
export { GradientText };
