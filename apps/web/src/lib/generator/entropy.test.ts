import { describe, expect, it } from "vitest";

import {
  crackTimeLabel,
  ENTROPY_PER_WORD,
  passphraseEntropyBits,
  passwordEntropyBits,
  strengthBand,
  strengthLabel,
} from "./entropy";
import type { PasswordOptions } from "./password";

const FULL_CHARSET: PasswordOptions = {
  length: 20,
  lowercase: true,
  uppercase: true,
  digits: true,
  symbols: true,
  symbolSet: "extended",
  excludeAmbiguous: false,
};

describe("passwordEntropyBits", () => {
  it("matches the known answer: 20 chars of the full union ≈ 130.5 bits", () => {
    // Union = 26 lowercase + 26 uppercase + 10 digits + 27 symbols = 89.
    const bits = passwordEntropyBits(FULL_CHARSET);
    expect(bits).toBeCloseTo(20 * Math.log2(89), 6);
    expect(bits).toBeGreaterThan(129);
    expect(bits).toBeLessThan(130);
  });

  it("scales with the enabled union size", () => {
    const lowercaseOnly = passwordEntropyBits({
      ...FULL_CHARSET,
      uppercase: false,
      digits: false,
      symbols: false,
    });
    expect(lowercaseOnly).toBeCloseTo(20 * Math.log2(26), 6);
  });

  it("uses the safe symbol set's smaller union when selected", () => {
    // Union = 26 + 26 + 10 + 8 safe symbols = 70.
    const bits = passwordEntropyBits({ ...FULL_CHARSET, symbolSet: "safe" });
    expect(bits).toBeCloseTo(20 * Math.log2(70), 6);
    expect(bits).toBeLessThan(passwordEntropyBits(FULL_CHARSET));
  });

  it("shrinks when ambiguous characters are excluded", () => {
    const plain = passwordEntropyBits({ ...FULL_CHARSET, length: 64 });
    const filtered = passwordEntropyBits({ ...FULL_CHARSET, length: 64, excludeAmbiguous: true });
    // Filtered union: 24 lowercase (no o, l) + 24 uppercase (no O, I) + 8 digits (no 0, 1) + 27 symbols = 83.
    expect(filtered).toBeLessThan(plain);
    expect(filtered).toBeCloseTo(64 * Math.log2(83), 6);
  });
});

describe("passphraseEntropyBits", () => {
  it("is exactly wordCount · log2(7776) without a number", () => {
    expect(ENTROPY_PER_WORD).toBeCloseTo(Math.log2(7776), 12);
    expect(passphraseEntropyBits({ wordCount: 6, includeNumber: false })).toBeCloseTo(
      6 * Math.log2(7776),
      12
    );
  });

  it("adds log2(10 · wordCount) when a number is included", () => {
    const bits = passphraseEntropyBits({ wordCount: 6, includeNumber: true });
    expect(bits).toBeCloseTo(6 * Math.log2(7776) + Math.log2(60), 12);
  });
});

describe("strengthBand", () => {
  it.each([
    { bits: 39, band: "weak" },
    { bits: 40, band: "fair" },
    { bits: 64, band: "fair" },
    { bits: 65, band: "good" },
    { bits: 89, band: "good" },
    { bits: 90, band: "strong" },
    { bits: 131, band: "strong" },
  ])("classifies $bits bits as $band", ({ bits, band }) => {
    expect(strengthBand(bits)).toBe(band);
    expect(strengthLabel(bits)).toBe(band.charAt(0).toUpperCase() + band.slice(1));
  });
});

describe("crackTimeLabel", () => {
  it("formats human units at 10^10 guesses/sec", () => {
    // 2^(30-1) / 1e10 ≈ 0.05 s → instantly
    expect(crackTimeLabel(30)).toBe("instantly");
    // 2^(45-1) / 1e10 ≈ 1.76e3 s ≈ 29.3 minutes
    expect(crackTimeLabel(45)).toContain("minutes");
    // 2^(60-1) / 1e10 ≈ 5.76e7 s ≈ 1.8 years
    expect(crackTimeLabel(60)).toContain("years");
    // 2^(80-1) / 1e10 ≈ 6.0e13 s ≈ 1.9 million years
    expect(crackTimeLabel(80)).toContain("million years");
    // 2^(131-1) / 1e10 ≈ 8.5e28 s → billions of years territory
    expect(crackTimeLabel(131)).toMatch(/years/);
  });
});
