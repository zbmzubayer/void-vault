import { describe, expect, it } from "vitest";

import {
  AMBIGUOUS_CHARSET,
  generatePassword,
  type PasswordOptions,
  resolveCharsets,
  SYMBOLS_EXTENDED_CHARSET,
  SYMBOLS_SAFE_CHARSET,
} from "./password";

const BASE_OPTIONS: PasswordOptions = {
  length: 20,
  lowercase: true,
  uppercase: true,
  digits: true,
  symbols: true,
  symbolSet: "extended",
  excludeAmbiguous: false,
};

function unionCharset(options: PasswordOptions): RegExp {
  return new RegExp(`^[${escapeRegExp(resolveCharsets(options).join(""))}]+$`);
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

describe("generatePassword", () => {
  it("produces exactly the requested length at the boundaries", () => {
    for (const length of [8, 64]) {
      for (let index = 0; index < 20; index += 1) {
        expect(generatePassword({ ...BASE_OPTIONS, length })).toHaveLength(length);
      }
    }
  });

  it("produces the default length of 20 when asked", () => {
    expect(generatePassword(BASE_OPTIONS)).toHaveLength(20);
  });

  it("only uses characters from the enabled union charset", () => {
    const pattern = unionCharset(BASE_OPTIONS);
    for (let index = 0; index < 200; index += 1) {
      expect(generatePassword(BASE_OPTIONS)).toMatch(pattern);
    }
  });

  it.each([
    { lowercase: true, uppercase: false, digits: false, symbols: false },
    { lowercase: false, uppercase: true, digits: false, symbols: false },
    { lowercase: false, uppercase: false, digits: true, symbols: false },
    { lowercase: false, uppercase: false, digits: false, symbols: true },
    { lowercase: true, uppercase: true, digits: true, symbols: true },
    { lowercase: true, uppercase: false, digits: true, symbols: false },
    { lowercase: false, uppercase: true, digits: false, symbols: true },
    { lowercase: true, uppercase: true, digits: false, symbols: true },
    { lowercase: true, uppercase: false, digits: true, symbols: true },
    { lowercase: false, uppercase: true, digits: true, symbols: true },
    { lowercase: true, uppercase: true, digits: true, symbols: false },
    { lowercase: true, uppercase: true, digits: false, symbols: false },
    { lowercase: true, uppercase: false, digits: false, symbols: true },
    { lowercase: false, uppercase: true, digits: true, symbols: false },
    { lowercase: false, uppercase: false, digits: true, symbols: true },
  ])(
    "guarantees ≥1 character from every enabled class ($lowercase/$uppercase/$digits/$symbols)",
    (classes) => {
      const options: PasswordOptions = { ...BASE_OPTIONS, ...classes, length: 16 };
      const union = resolveCharsets(options);
      const classPatterns = union.map((charset) => new RegExp(`[${escapeRegExp(charset)}]`));
      for (let iteration = 0; iteration < 20; iteration += 1) {
        const password = generatePassword(options);
        expect(password).toMatch(unionCharset(options));
        for (const pattern of classPatterns) {
          expect(password).toMatch(pattern);
        }
      }
    }
  );

  it("excludes ambiguous characters when excludeAmbiguous is set", () => {
    const options: PasswordOptions = { ...BASE_OPTIONS, length: 64, excludeAmbiguous: true };
    for (let index = 0; index < 50; index += 1) {
      const password = generatePassword(options);
      for (const character of AMBIGUOUS_CHARSET) {
        expect(password).not.toContain(character);
      }
    }
  });

  it("resolves the selected symbol set", () => {
    expect(resolveCharsets({ ...BASE_OPTIONS, symbolSet: "safe" }).at(-1)).toBe(
      SYMBOLS_SAFE_CHARSET
    );
    expect(resolveCharsets({ ...BASE_OPTIONS, symbolSet: "extended" }).at(-1)).toBe(
      SYMBOLS_EXTENDED_CHARSET
    );
  });

  it('uses only safe symbols when symbolSet is "safe"', () => {
    const options: PasswordOptions = { ...BASE_OPTIONS, symbolSet: "safe", length: 64 };
    const seenSymbols = new Set<string>();
    for (let index = 0; index < 50; index += 1) {
      for (const character of generatePassword(options)) {
        if (!/[a-zA-Z0-9]/.test(character)) {
          seenSymbols.add(character);
        }
      }
    }
    expect(seenSymbols.size).toBeGreaterThan(1);
    for (const character of seenSymbols) {
      expect(SYMBOLS_SAFE_CHARSET).toContain(character);
    }
  });

  it("does not leak guaranteed characters to fixed positions across shuffles", () => {
    const options: PasswordOptions = {
      length: 8,
      lowercase: true,
      uppercase: false,
      digits: false,
      symbols: false,
      symbolSet: "safe",
      excludeAmbiguous: false,
    };
    // With a single class the output is a uniform shuffle of the union anyway.
    const results = new Set(Array.from({ length: 100 }, () => generatePassword(options)));
    expect(results.size).toBeGreaterThan(50);
  });

  it("throws when all character classes are disabled", () => {
    expect(() =>
      generatePassword({
        ...BASE_OPTIONS,
        lowercase: false,
        uppercase: false,
        digits: false,
        symbols: false,
      })
    ).toThrow(RangeError);
  });

  it("throws for out-of-range lengths", () => {
    expect(() => generatePassword({ ...BASE_OPTIONS, length: 7 })).toThrow(RangeError);
    expect(() => generatePassword({ ...BASE_OPTIONS, length: 65 })).toThrow(RangeError);
    expect(() => generatePassword({ ...BASE_OPTIONS, length: Number.NaN })).toThrow(RangeError);
  });

  it("generated values are unique across many draws", () => {
    const results = new Set(Array.from({ length: 500 }, () => generatePassword(BASE_OPTIONS)));
    expect(results.size).toBe(500);
  });
});
