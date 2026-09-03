"use client";

import { cn } from "@/lib/cn";
import {
  CRACK_GUESSES_PER_SECOND,
  crackTimeLabel,
  strengthBand,
  strengthLabel,
} from "@/lib/generator";

import { Meter, MeterIndicator, MeterLabel, MeterTrack } from "@/components/ui/meter";
import { Tooltip, TooltipPopup, TooltipTrigger } from "@/components/ui/tooltip";

/** Meter full-scale: 128 bits ≈ the strongest configurable output (~131 bits). */
const METER_MAX_BITS = 128;

const BAND_INDICATOR_COLORS = {
  weak: "bg-danger",
  fair: "bg-warning",
  good: "bg-info",
  strong: "bg-success",
} as const;

const BAND_LABEL_COLORS = {
  weak: "text-danger",
  fair: "text-warning",
  good: "text-info",
  strong: "text-success",
} as const;

interface StrengthMeterProps {
  /** Theoretical entropy of the generator configuration, in bits. */
  bits: number;
}

export function StrengthMeter({ bits }: StrengthMeterProps) {
  const band = strengthBand(bits);
  const roundedBits = Math.round(bits);

  return (
    <Meter
      value={Math.min(bits, METER_MAX_BITS)}
      min={0}
      max={METER_MAX_BITS}
      aria-label="Password strength"
      className="gap-1.5"
    >
      <div className="flex items-center justify-between">
        <MeterLabel className="text-muted-foreground text-xs">Strength</MeterLabel>
        <Tooltip>
          <TooltipTrigger
            type="button"
            className={cn("font-medium text-xs tabular-nums", BAND_LABEL_COLORS[band])}
          >
            {roundedBits} bits · {strengthLabel(bits)}
          </TooltipTrigger>
          <TooltipPopup>
            Entropy of this generator config, not a guess at the string. Assumes an offline attack
            at {CRACK_GUESSES_PER_SECOND.toExponential(0)} guesses/sec.
          </TooltipPopup>
        </Tooltip>
      </div>
      <MeterTrack className="h-1.5">
        <MeterIndicator className={BAND_INDICATOR_COLORS[band]} />
      </MeterTrack>
      <span className="text-muted-foreground/70 text-xs tabular-nums">
        <span className="font-medium text-foreground">{crackTimeLabel(bits)}</span> to crack at{" "}
        {CRACK_GUESSES_PER_SECOND.toExponential(0)} guesses/sec
      </span>
    </Meter>
  );
}
