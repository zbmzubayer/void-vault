/**
 * Unbiased random helpers built on the WebCrypto CSPRNG.
 *
 * Every draw goes through `crypto.getRandomValues` — never `Math.random()`.
 * `randomInt` uses rejection sampling to eliminate modulo bias.
 */

const UINT32_RANGE = 0x1_0000_0000; // 2^32

/**
 * Returns a uniformly distributed integer in `[0, maxExclusive)`.
 * Rejects values in the biased tail so every outcome is equally likely.
 */
export function randomInt(maxExclusive: number): number {
  if (!Number.isInteger(maxExclusive) || maxExclusive <= 0) {
    throw new RangeError("maxExclusive must be a positive integer");
  }
  if (maxExclusive > UINT32_RANGE) {
    throw new RangeError("maxExclusive must not exceed 2^32");
  }

  // Largest multiple of maxExclusive that fits in 32 bits.
  const limit = UINT32_RANGE - (UINT32_RANGE % maxExclusive);
  const buffer = new Uint32Array(1);
  let value: number;
  do {
    crypto.getRandomValues(buffer);
    value = buffer[0];
  } while (value >= limit);
  return value % maxExclusive;
}

/** Returns a uniformly chosen element of a non-empty array. */
export function randomChoice<T>(array: readonly T[]): T {
  if (array.length === 0) {
    throw new RangeError("randomChoice requires a non-empty array");
  }
  return array[randomInt(array.length)];
}

/** In-place Fisher–Yates shuffle; returns the same array for convenience. */
export function shuffle<T>(array: T[]): T[] {
  for (let index = array.length - 1; index > 0; index -= 1) {
    const swapIndex = randomInt(index + 1);
    [array[index], array[swapIndex]] = [array[swapIndex], array[index]];
  }
  return array;
}
