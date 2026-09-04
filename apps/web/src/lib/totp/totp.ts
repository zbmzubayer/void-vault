/**
 * Client-side TOTP (RFC 6238) generation and secret parsing.
 *
 * Zero dependencies — HMAC runs over WebCrypto (`crypto.subtle`), the same trust
 * level as the rest of `lib/crypto`. Secrets are stored encrypted in the vault
 * exactly like passwords; codes are generated locally for display/copy only.
 */

export type TotpAlgorithm = "SHA-1" | "SHA-256" | "SHA-512";

export interface ParsedTotp {
  secret: Uint8Array<ArrayBuffer>;
  period: number;
  digits: number;
  algorithm: TotpAlgorithm;
}

const DEFAULT_PERIOD = 30;
const DEFAULT_DIGITS = 6;
const DEFAULT_ALGORITHM: TotpAlgorithm = "SHA-1";

const BASE32_ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";

/** Valid base32 data lengths (mod 8) per RFC 4648 padding rules. */
const VALID_BASE32_REMAINDERS = new Set([0, 2, 4, 5, 7]);

/**
 * Decodes a base32 string (RFC 4648). Whitespace is ignored and `=` padding
 * is optional; input is case-insensitive.
 */
export function decodeBase32(input: string): Uint8Array<ArrayBuffer> {
  const cleaned = input.replace(/\s+/g, "").replace(/=+$/, "").toUpperCase();

  if (cleaned.length === 0) {
    throw new Error("Base32 secret is empty");
  }
  if (!/^[A-Z2-7]+$/.test(cleaned)) {
    throw new Error("Invalid base32 secret: only A–Z and 2–7 are allowed");
  }
  if (!VALID_BASE32_REMAINDERS.has(cleaned.length % 8)) {
    throw new Error("Invalid base32 secret: length is not a valid base32 size");
  }

  const bytes: number[] = [];
  let buffer = 0;
  let bits = 0;

  for (const char of cleaned) {
    buffer = (buffer << 5) | BASE32_ALPHABET.indexOf(char);
    bits += 5;
    if (bits >= 8) {
      bits -= 8;
      bytes.push((buffer >>> bits) & 0xff);
    }
  }

  return new Uint8Array(bytes);
}

function parseRawBase32(input: string): ParsedTotp {
  const secret = decodeBase32(input);
  if (secret.length === 0) {
    throw new Error("TOTP secret decodes to zero bytes");
  }
  return { secret, period: DEFAULT_PERIOD, digits: DEFAULT_DIGITS, algorithm: DEFAULT_ALGORITHM };
}

function parsePositiveInt(value: string | null, fallback: number): number {
  if (value === null) return fallback;
  const parsed = Number.parseInt(value, 10);
  if (!Number.isFinite(parsed)) {
    throw new Error(`Invalid numeric value "${value}" in otpauth:// URI`);
  }
  return parsed;
}

function normalizeAlgorithm(value: string | null): TotpAlgorithm {
  if (value === null) return DEFAULT_ALGORITHM;
  switch (value.toUpperCase()) {
    case "SHA1":
    case "SHA-1":
      return "SHA-1";
    case "SHA256":
    case "SHA-256":
      return "SHA-256";
    case "SHA512":
    case "SHA-512":
      return "SHA-512";
    default:
      throw new Error(`Unsupported TOTP algorithm "${value}"`);
  }
}

function parseOtpauthUri(input: string): ParsedTotp {
  let url: URL;
  try {
    url = new URL(input);
  } catch {
    throw new Error("Invalid TOTP secret: not a valid otpauth:// URI");
  }

  if (url.protocol !== "otpauth:") {
    throw new Error("Invalid TOTP secret: URI must use the otpauth:// scheme");
  }
  if (url.hostname.toLowerCase() !== "totp") {
    throw new Error("Invalid TOTP secret: only otpauth://totp URIs are supported");
  }

  const secretParam = url.searchParams.get("secret");
  if (!secretParam) {
    throw new Error("Invalid TOTP secret: otpauth:// URI is missing the secret parameter");
  }
  const secret = decodeBase32(secretParam);
  if (secret.length === 0) {
    throw new Error("TOTP secret decodes to zero bytes");
  }

  const period = parsePositiveInt(url.searchParams.get("period"), DEFAULT_PERIOD);
  if (period < 5 || period > 60) {
    throw new Error(`Invalid TOTP period ${period}: must be between 5 and 60 seconds`);
  }

  const digits = parsePositiveInt(url.searchParams.get("digits"), DEFAULT_DIGITS);
  if (digits < 6 || digits > 8) {
    throw new Error(`Invalid TOTP digits ${digits}: must be between 6 and 8`);
  }

  const algorithm = normalizeAlgorithm(url.searchParams.get("algorithm"));

  return { secret, period, digits, algorithm };
}

/**
 * Parses a TOTP secret: either a raw base32 secret (case-insensitive, optional
 * `=` padding, whitespace ignored) or a full `otpauth://totp/...` URI with
 * `secret`, `period`, `digits`, and `algorithm` query parameters
 * (defaulting to period 30, digits 6, SHA-1).
 */
export function parseTotpSecret(input: string): ParsedTotp {
  const trimmed = input.trim();
  if (!trimmed) {
    throw new Error("TOTP secret is empty");
  }
  if (/^otpauth:\/\//i.test(trimmed)) {
    return parseOtpauthUri(trimmed);
  }
  return parseRawBase32(trimmed);
}

/** Convenience check for form validation: true when `input` parses cleanly. */
export function isValidTotpSecret(input: string): boolean {
  try {
    parseTotpSecret(input);
    return true;
  } catch {
    return false;
  }
}

/**
 * Generates a TOTP code per RFC 6238: HMAC of the 8-byte big-endian counter
 * over `floor(epochSeconds / period)`, dynamic truncation, mod 10^digits,
 * zero-padded. `at` (Date or epoch milliseconds) is injectable for tests.
 */
export async function generateTotp(
  parsed: ParsedTotp,
  options: { at?: Date | number } = {}
): Promise<string> {
  const atMs = options.at instanceof Date ? options.at.getTime() : (options.at ?? Date.now());
  const counter = Math.floor(atMs / 1000 / parsed.period);

  const counterBytes = new Uint8Array(8);
  new DataView(counterBytes.buffer).setBigUint64(0, BigInt(counter));

  const key = await crypto.subtle.importKey(
    "raw",
    parsed.secret,
    { name: "HMAC", hash: parsed.algorithm },
    false,
    ["sign"]
  );
  const hmac = new Uint8Array(await crypto.subtle.sign("HMAC", key, counterBytes));

  const offset = hmac[hmac.length - 1] & 0x0f;
  const binary = new DataView(hmac.buffer).getUint32(offset) & 0x7fffffff;

  return String(binary % 10 ** parsed.digits).padStart(parsed.digits, "0");
}

/** Groups a TOTP code for display: `123456` → `123 456`, `12345678` → `1234 5678`. */
export function formatTotpCode(code: string): string {
  if (code.length % 2 !== 0) return code;
  const half = code.length / 2;
  return `${code.slice(0, half)} ${code.slice(half)}`;
}
