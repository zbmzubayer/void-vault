import { describe, expect, it } from "vitest";

import { generatePassphrase } from "./passphrase";
import { EFF_WORDLIST } from "./wordlist-eff";

const BASE_OPTIONS = {
  wordCount: 6,
  separator: " ",
  capitalize: false,
  includeNumber: false,
} as const;

describe("EFF wordlist integrity", () => {
  it("contains exactly 7,776 unique lowercase words", () => {
    expect(EFF_WORDLIST).toHaveLength(7776);
    expect(new Set(EFF_WORDLIST).size).toBe(7776);
    for (const word of EFF_WORDLIST) {
      expect(word).toMatch(/^[a-z-]+$/);
    }
  });
});

describe("generatePassphrase", () => {
  it("produces the requested word count joined by the separator", () => {
    for (const wordCount of [4, 10]) {
      const passphrase = generatePassphrase({ ...BASE_OPTIONS, wordCount });
      expect(passphrase.split(" ")).toHaveLength(wordCount);
    }
  });

  it("honors custom separators", () => {
    for (const separator of ["-", ".", ",", "|"]) {
      const passphrase = generatePassphrase({ ...BASE_OPTIONS, separator });
      expect(passphrase.split(separator)).toHaveLength(BASE_OPTIONS.wordCount);
    }
  });

  it("joins words directly when the separator is empty", () => {
    const passphrase = generatePassphrase({ ...BASE_OPTIONS, separator: "" });
    expect(passphrase).toMatch(/^[a-z]+$/);
    expect(passphrase.length).toBeGreaterThanOrEqual(BASE_OPTIONS.wordCount * 2);
  });

  it("uses only words from the wordlist", () => {
    const wordlist = new Set(EFF_WORDLIST);
    for (let index = 0; index < 100; index += 1) {
      const passphrase = generatePassphrase(BASE_OPTIONS);
      for (const word of passphrase.split(" ")) {
        expect(wordlist.has(word)).toBe(true);
      }
    }
  });

  it("capitalizes word initials only when capitalize is set", () => {
    for (let index = 0; index < 50; index += 1) {
      const plain = generatePassphrase(BASE_OPTIONS);
      for (const word of plain.split(" ")) {
        expect(word).toMatch(/^[a-z]/);
      }

      const capitalized = generatePassphrase({ ...BASE_OPTIONS, capitalize: true });
      for (const word of capitalized.split(" ")) {
        expect(word).toMatch(/^[A-Z]/);
        expect(wordlistHas(word.charAt(0).toLowerCase() + word.slice(1))).toBe(true);
      }
    }
  });

  it("appends exactly one digit to a single word when includeNumber is set", () => {
    const wordlist = new Set(EFF_WORDLIST);
    for (let index = 0; index < 100; index += 1) {
      const passphrase = generatePassphrase({ ...BASE_OPTIONS, includeNumber: true });
      const words = passphrase.split(" ");
      expect(words).toHaveLength(BASE_OPTIONS.wordCount);

      const digitSuffixed = words.filter((word) => /\d$/.test(word));
      expect(digitSuffixed).toHaveLength(1);
      expect(digitSuffixed[0]).toMatch(/\d$/);

      for (const word of words) {
        expect(wordlist.has(word.replace(/\d$/, ""))).toBe(true);
      }
    }
  });

  it("throws for out-of-range word counts", () => {
    expect(() => generatePassphrase({ ...BASE_OPTIONS, wordCount: 3 })).toThrow(RangeError);
    expect(() => generatePassphrase({ ...BASE_OPTIONS, wordCount: 11 })).toThrow(RangeError);
  });
});

function wordlistHas(word: string): boolean {
  return EFF_WORDLIST.includes(word);
}
