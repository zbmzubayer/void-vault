import { randomInt, shuffle } from "./random";

export const LOWERCASE_CHARSET = "abcdefghijklmnopqrstuvwxyz";
export const UPPERCASE_CHARSET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
export const DIGITS_CHARSET = "0123456789";
/**
 * Safe symbol set — the most broadly accepted symbols, maximizing site
 * compatibility (no brackets or punctuation that stricter forms reject).
 */
export const SYMBOLS_SAFE_CHARSET = "!@#$%^&*";
/**
 * Extended symbol set — adds brackets and punctuation for more entropy per
 * character. Avoids backtick, quote, and backslash, which break some forms
 * and shells.
 */
export const SYMBOLS_EXTENDED_CHARSET = "!@#$%^&*()-_=+[]{};:,.<>?/~";

/** Characters that are easy to misread; filtered out when `excludeAmbiguous`. */
export const AMBIGUOUS_CHARSET = "0Ool1I";

export type SymbolSet = "safe" | "extended";

export interface PasswordOptions {
  /** 8–64 */
  length: number;
  lowercase: boolean;
  uppercase: boolean;
  digits: boolean;
  symbols: boolean;
  /** Which symbol set to draw from when `symbols` is enabled. */
  symbolSet: SymbolSet;
  excludeAmbiguous: boolean;
}

function filterAmbiguous(charset: string): string {
  return [...charset].filter((character) => !AMBIGUOUS_CHARSET.includes(character)).join("");
}

/** Returns the effective (ambiguity-filtered) charset for each enabled class. */
export function resolveCharsets(options: PasswordOptions): string[] {
  const charsets: string[] = [];
  if (options.lowercase) {
    charsets.push(
      options.excludeAmbiguous ? filterAmbiguous(LOWERCASE_CHARSET) : LOWERCASE_CHARSET
    );
  }
  if (options.uppercase) {
    charsets.push(
      options.excludeAmbiguous ? filterAmbiguous(UPPERCASE_CHARSET) : UPPERCASE_CHARSET
    );
  }
  if (options.digits) {
    charsets.push(options.excludeAmbiguous ? filterAmbiguous(DIGITS_CHARSET) : DIGITS_CHARSET);
  }
  if (options.symbols) {
    const symbols = options.symbolSet === "safe" ? SYMBOLS_SAFE_CHARSET : SYMBOLS_EXTENDED_CHARSET;
    charsets.push(symbols); // No ambiguous characters in either symbol set.
  }
  return charsets;
}

/**
 * Generates a uniform random password: one character from every enabled class
 * (guaranteeing class coverage), the remainder from the union, then a
 * Fisher–Yates shuffle so positional information is not leaked.
 */
export function generatePassword(options: PasswordOptions): string {
  const length = Math.floor(options.length);
  if (!Number.isFinite(length) || length < 8 || length > 64) {
    throw new RangeError("length must be an integer between 8 and 64");
  }

  const charsets = resolveCharsets(options);
  if (charsets.length === 0) {
    throw new RangeError("at least one character class must be enabled");
  }
  if (charsets.some((charset) => charset.length === 0)) {
    throw new RangeError("a character class became empty after excluding ambiguous characters");
  }

  const union = charsets.join("");

  // Guarantee at least one character from every enabled class when possible.
  const guaranteed = Math.min(charsets.length, length);
  const characters: string[] = [];
  for (let index = 0; index < guaranteed; index += 1) {
    const charset = charsets[index];
    characters.push(charset[randomInt(charset.length)]);
  }
  for (let index = guaranteed; index < length; index += 1) {
    characters.push(union[randomInt(union.length)]);
  }

  shuffle(characters);
  return characters.join("");
}
