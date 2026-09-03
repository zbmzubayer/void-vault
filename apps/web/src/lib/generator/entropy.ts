import { WORDLIST_SIZE } from "./passphrase";
import { type PasswordOptions, resolveCharsets } from "./password";

export const ENTROPY_PER_WORD = Math.log2(WORDLIST_SIZE); // log2(7776) ≈ 12.9

/** Crack-time assumption for the estimate label: 10^10 offline guesses per second. */
export const CRACK_GUESSES_PER_SECOND = 10_000_000_000;

export type StrengthBand = "weak" | "fair" | "good" | "strong";

/**
 * Theoretical entropy of the generator's configuration (not a measurement of
 * the generated string — generation is uniform by construction).
 */
export function passwordEntropyBits(options: PasswordOptions): number {
  const unionSize = resolveCharsets(options).join("").length;
  return options.length * Math.log2(unionSize);
}

/** Theoretical entropy of a passphrase configuration. */
export function passphraseEntropyBits(options: {
  wordCount: number;
  includeNumber: boolean;
}): number {
  const base = options.wordCount * ENTROPY_PER_WORD;
  if (!options.includeNumber) {
    return base;
  }
  // Which word carries the digit, plus the digit itself.
  return base + Math.log2(10) + Math.log2(options.wordCount);
}

export function strengthBand(bits: number): StrengthBand {
  if (bits < 40) {
    return "weak";
  }
  if (bits < 65) {
    return "fair";
  }
  if (bits < 90) {
    return "good";
  }
  return "strong";
}

const BAND_LABELS: Record<StrengthBand, string> = {
  weak: "Weak",
  fair: "Fair",
  good: "Good",
  strong: "Strong",
};

export function strengthLabel(bits: number): string {
  return BAND_LABELS[strengthBand(bits)];
}

/** Median guesses ≈ 2^(bits-1) for a uniform keyspace. */
function crackTimeSeconds(bits: number): number {
  return 2 ** (bits - 1) / CRACK_GUESSES_PER_SECOND;
}

/**
 * Human-readable crack-time estimate under the offline-attack assumption
 * (median of 2^(bits-1) guesses at 10^10 guesses/sec).
 */
export function crackTimeLabel(bits: number): string {
  const seconds = crackTimeSeconds(bits);
  if (seconds < 1) {
    return "instantly";
  }
  const units: Array<[string, number]> = [
    ["billion years", 1_000_000_000 * 365.25 * 24 * 60 * 60],
    ["million years", 1_000_000 * 365.25 * 24 * 60 * 60],
    ["years", 365.25 * 24 * 60 * 60],
    ["months", (365.25 / 12) * 24 * 60 * 60],
    ["days", 24 * 60 * 60],
    ["hours", 60 * 60],
    ["minutes", 60],
    ["seconds", 1],
  ];
  for (const [unit, unitSeconds] of units) {
    if (seconds >= unitSeconds) {
      const value = seconds / unitSeconds;
      const rounded = value >= 100 ? Math.round(value) : Math.round(value * 10) / 10;
      return `≈ ${rounded} ${unit}`;
    }
  }
  return "instantly";
}
