import { describe, expect, it } from "vitest";

import { decodeBase32, generateTotp, isValidTotpSecret, parseTotpSecret } from "./totp";

// RFC 6238 Appendix B known-answer vectors.
const SHA1_SECRET = "GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ"; // ASCII "12345678901234567890"
const SHA256_SECRET = "GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQGEZA"; // ASCII "12345678901234567890123456789012"
const SHA512_SECRET =
  "GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQGEZDGNA"; // ASCII "1234567890123456789012345678901234567890123456789012345678901234"

const SHA1_VECTORS = [
  { time: 59, expected: "94287082" },
  { time: 1111111109, expected: "07081804" },
  { time: 1111111111, expected: "14050471" },
  { time: 1234567890, expected: "89005924" },
  { time: 2000000000, expected: "69279037" },
  { time: 20000000000, expected: "65353130" },
] as const;

describe("base32 decoding", () => {
  it("round-trips arbitrary byte strings", () => {
    for (const size of [1, 2, 4, 5, 7, 8, 16, 20, 32, 64]) {
      const bytes = crypto.getRandomValues(new Uint8Array(size));
      // Encode here by re-deriving from the decoder alphabet would be circular;
      // instead verify against a hand-rolled encoder.
      const encoded = bytesToBase32(bytes);
      expect(decodeBase32(encoded)).toEqual(bytes);
    }
  });

  it("accepts lowercase input and optional = padding", () => {
    expect(decodeBase32("mfrggzdfmztwq2lk")).toEqual(new TextEncoder().encode("abcdefghij"));
    expect(decodeBase32("MFRGGZDFMZTWQ2LK")).toEqual(new TextEncoder().encode("abcdefghij"));
    expect(decodeBase32("MFRGGZDFMZTWQ2LK=")).toEqual(new TextEncoder().encode("abcdefghij"));
    expect(decodeBase32("mfrg gzdf mztw q2lk")).toEqual(new TextEncoder().encode("abcdefghij"));
  });

  it("rejects invalid characters and invalid lengths", () => {
    expect(() => decodeBase32("MFRGGZDFMZTWQ2L!")).toThrow();
    expect(() => decodeBase32("ABC1")).toThrow(); // "1" is not in the alphabet
    expect(() => decodeBase32("ABC")).toThrow(); // 3 mod 8 is not a valid size
    expect(() => decodeBase32("AB")).not.toThrow();
  });
});

describe("parseTotpSecret", () => {
  it("parses a raw base32 secret with defaults", () => {
    const parsed = parseTotpSecret(SHA1_SECRET);
    expect(parsed.period).toBe(30);
    expect(parsed.digits).toBe(6);
    expect(parsed.algorithm).toBe("SHA-1");
    expect(new TextDecoder().decode(parsed.secret)).toBe("12345678901234567890");
  });

  it("accepts lowercase, padded, and grouped base32", () => {
    const parsed = parseTotpSecret("gezdgnbvgy3tqojqgezdgnbvgy3tqojq");
    expect(new TextDecoder().decode(parsed.secret)).toBe("12345678901234567890");
  });

  it("parses an otpauth:// URI with defaults", () => {
    const parsed = parseTotpSecret(
      "otpauth://totp/Example:alice@example.com?secret=GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ"
    );
    expect(new TextDecoder().decode(parsed.secret)).toBe("12345678901234567890");
    expect(parsed.period).toBe(30);
    expect(parsed.digits).toBe(6);
    expect(parsed.algorithm).toBe("SHA-1");
  });

  it("honors period, digits, and algorithm overrides in the URI", () => {
    const parsed = parseTotpSecret(
      "otpauth://totp/Example:alice?secret=GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ&period=45&digits=7&algorithm=SHA256"
    );
    expect(parsed.period).toBe(45);
    expect(parsed.digits).toBe(7);
    expect(parsed.algorithm).toBe("SHA-256");
  });

  it("rejects malformed input", () => {
    expect(() => parseTotpSecret("")).toThrow();
    expect(() => parseTotpSecret("   ")).toThrow();
    expect(() => parseTotpSecret("not!base32")).toThrow();
    expect(() => parseTotpSecret("otpauth://hotp/label?secret=GEZDGNBVGY3TQOJQ")).toThrow();
    expect(() => parseTotpSecret("https://example.com?secret=GEZDGNBVGY3TQOJQ")).toThrow();
    expect(() => parseTotpSecret("otpauth://totp/label")).toThrow();
    expect(() =>
      parseTotpSecret("otpauth://totp/label?secret=GEZDGNBVGY3TQOJQ&digits=4")
    ).toThrow();
    expect(() =>
      parseTotpSecret("otpauth://totp/label?secret=GEZDGNBVGY3TQOJQ&period=120")
    ).toThrow();
    expect(() =>
      parseTotpSecret("otpauth://totp/label?secret=GEZDGNBVGY3TQOJQ&algorithm=MD5")
    ).toThrow();
  });
});

describe("generateTotp (RFC 6238 Appendix B)", () => {
  it.each(SHA1_VECTORS)(
    "matches the 8-digit SHA-1 vector at T=$time",
    async ({ time, expected }) => {
      const code = await generateTotp(
        { secret: decodeBase32(SHA1_SECRET), period: 30, digits: 8, algorithm: "SHA-1" },
        { at: time * 1000 }
      );
      expect(code).toBe(expected);
    }
  );

  it.each(SHA1_VECTORS)(
    "the 6-digit truncation equals the vector mod 10^6 at T=$time",
    async ({ time, expected }) => {
      const code = await generateTotp(
        { secret: decodeBase32(SHA1_SECRET), period: 30, digits: 6, algorithm: "SHA-1" },
        { at: time * 1000 }
      );
      expect(code).toBe((Number.parseInt(expected, 10) % 1_000_000).toString().padStart(6, "0"));
    }
  );

  it("matches the SHA-256 vector at T=59", async () => {
    const code = await generateTotp(
      { secret: decodeBase32(SHA256_SECRET), period: 30, digits: 8, algorithm: "SHA-256" },
      { at: 59 * 1000 }
    );
    expect(code).toBe("46119246");
  });

  it("matches the SHA-512 vector at T=59", async () => {
    const code = await generateTotp(
      { secret: decodeBase32(SHA512_SECRET), period: 30, digits: 8, algorithm: "SHA-512" },
      { at: 59 * 1000 }
    );
    expect(code).toBe("90693936");
  });

  it("generates a 6-digit code from a parsed otpauth:// URI", async () => {
    const parsed = parseTotpSecret(
      "otpauth://totp/Example:alice?secret=GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ&digits=6"
    );
    const code = await generateTotp(parsed, { at: 59 * 1000 });
    expect(code).toBe("287082");
  });

  it("accepts a Date for `at`", async () => {
    const code = await generateTotp(
      { secret: decodeBase32(SHA1_SECRET), period: 30, digits: 8, algorithm: "SHA-1" },
      { at: new Date(59 * 1000) }
    );
    expect(code).toBe("94287082");
  });
});

describe("isValidTotpSecret", () => {
  it("accepts base32 secrets and otpauth:// URIs", () => {
    expect(isValidTotpSecret(SHA1_SECRET)).toBe(true);
    expect(isValidTotpSecret("gezdgnbvgy3tqojq")).toBe(true);
    expect(
      isValidTotpSecret(
        "otpauth://totp/Example:alice?secret=GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ&digits=8"
      )
    ).toBe(true);
  });

  it("rejects invalid input", () => {
    expect(isValidTotpSecret("")).toBe(false);
    expect(isValidTotpSecret("hello world!")).toBe(false);
    expect(isValidTotpSecret("JBSW=Y3DP")).toBe(false);
    expect(isValidTotpSecret("otpauth://totp/label?digits=6")).toBe(false);
  });
});

// Local base32 encoder used to cross-check the decoder (independent of any library).
function bytesToBase32(bytes: Uint8Array): string {
  const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
  let bits = 0;
  let value = 0;
  let output = "";
  for (const byte of bytes) {
    value = (value << 8) | byte;
    bits += 8;
    while (bits >= 5) {
      output += alphabet[(value >>> (bits - 5)) & 31];
      bits -= 5;
    }
  }
  if (bits > 0) {
    output += alphabet[(value << (5 - bits)) & 31];
  }
  return output;
}
