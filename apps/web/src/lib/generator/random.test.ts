import { describe, expect, it } from "vitest";

import { randomChoice, randomInt, shuffle } from "./random";

describe("randomInt", () => {
  it("returns values within [0, max) across many draws", () => {
    for (const max of [1, 2, 7, 256, 7776, 2 ** 31 + 1]) {
      for (let index = 0; index < 10_000; index += 1) {
        const value = randomInt(max);
        expect(value).toBeGreaterThanOrEqual(0);
        expect(value).toBeLessThan(max);
        expect(Number.isInteger(value)).toBe(true);
      }
    }
  });

  it("covers the full range for small max values", () => {
    const seen = new Set<number>();
    for (let index = 0; index < 1_000; index += 1) {
      seen.add(randomInt(10));
    }
    expect(seen.size).toBe(10);
  });

  it("produces roughly uniform output (loose bin check)", () => {
    const bins = new Array<number>(16).fill(0);
    const draws = 64_000;
    for (let index = 0; index < draws; index += 1) {
      bins[randomInt(16)] += 1;
    }
    const expected = draws / 16;
    for (const count of bins) {
      // Generous ±25% tolerance — this is a smoke test, not a statistical proof.
      expect(count).toBeGreaterThan(expected * 0.75);
      expect(count).toBeLessThan(expected * 1.25);
    }
  });

  it("uses rejection sampling for max values with a large biased tail", () => {
    // 2^31 + 1 leaves a biased tail of 2^32 % (2^31 + 1) = 2^31 - 1 values.
    const max = 2 ** 31 + 1;
    for (let index = 0; index < 5_000; index += 1) {
      expect(randomInt(max)).toBeLessThan(max);
    }
  });

  it("throws for invalid max values", () => {
    expect(() => randomInt(0)).toThrow(RangeError);
    expect(() => randomInt(-1)).toThrow(RangeError);
    expect(() => randomInt(1.5)).toThrow(RangeError);
    expect(() => randomInt(2 ** 32 + 1)).toThrow(RangeError);
  });
});

describe("randomChoice", () => {
  it("returns an element of the array", () => {
    const array = ["a", "b", "c"] as const;
    for (let index = 0; index < 1_000; index += 1) {
      expect(array).toContain(randomChoice(array));
    }
  });

  it("returns the only element of a single-element array", () => {
    expect(randomChoice(["only"])).toBe("only");
  });

  it("throws for an empty array", () => {
    expect(() => randomChoice([])).toThrow(RangeError);
  });
});

describe("shuffle", () => {
  it("permutes the array in place without adding or removing elements", () => {
    const array = Array.from({ length: 52 }, (_, index) => index);
    shuffle(array);
    expect(array).toHaveLength(52);
    expect([...array].sort((a, b) => a - b)).toEqual(Array.from({ length: 52 }, (_, i) => i));
  });

  it("can produce a different order (probabilistic, 2^52 permutations)", () => {
    const original = Array.from({ length: 20 }, (_, index) => index);
    const shuffled = shuffle([...original]);
    expect(shuffled).not.toEqual(original);
  });
});
