import { Meter as MeterPrimitive } from "@base-ui/react/meter";

import { cn } from "@/lib/cn";

export function Meter({ className, ...props }: React.ComponentProps<typeof MeterPrimitive.Root>) {
  return (
    <MeterPrimitive.Root
      data-slot="meter"
      className={cn("flex flex-col gap-2", className)}
      {...props}
    />
  );
}

export function MeterLabel({
  className,
  ...props
}: React.ComponentProps<typeof MeterPrimitive.Label>) {
  return (
    <MeterPrimitive.Label data-slot="meter-label" className={cn("text-sm", className)} {...props} />
  );
}

export function MeterValue({
  className,
  ...props
}: React.ComponentProps<typeof MeterPrimitive.Value>) {
  return (
    <MeterPrimitive.Value
      data-slot="meter-value"
      className={cn("text-muted-foreground text-sm tabular-nums", className)}
      {...props}
    />
  );
}

export function MeterTrack({
  className,
  ...props
}: React.ComponentProps<typeof MeterPrimitive.Track>) {
  return (
    <MeterPrimitive.Track
      data-slot="meter-track"
      className={cn("relative h-2 w-full overflow-hidden rounded-full bg-input", className)}
      {...props}
    />
  );
}

export function MeterIndicator({
  className,
  ...props
}: React.ComponentProps<typeof MeterPrimitive.Indicator>) {
  return (
    <MeterPrimitive.Indicator
      data-slot="meter-indicator"
      className={cn(
        "h-full rounded-full bg-primary transition-[width,background-color] duration-300",
        className
      )}
      {...props}
    />
  );
}

export { MeterPrimitive };
