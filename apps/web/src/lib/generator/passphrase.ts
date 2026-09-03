import { randomChoice, randomInt } from "./random";
import { EFF_WORDLIST } from "./wordlist-eff";

export const WORDLIST_SIZE = EFF_WORDLIST.length;

export interface PassphraseOptions {
  /** 4–10 */
  wordCount: number;
  separator: string;
  /** Uppercase each word's first letter. Purely cosmetic — adds no entropy. */
  capitalize: boolean;
  /** Append a random digit to a randomly chosen word. Adds log2(10·wordCount) bits. */
  includeNumber: boolean;
}

/**
 * Generates a Diceware-style passphrase from the EFF large wordlist.
 * Each word contributes exactly log2(7776) ≈ 12.9 bits of entropy.
 */
export function generatePassphrase(options: PassphraseOptions): string {
  const wordCount = Math.floor(options.wordCount);
  if (!Number.isFinite(wordCount) || wordCount < 4 || wordCount > 10) {
    throw new RangeError("wordCount must be an integer between 4 and 10");
  }

  const words: string[] = [];
  for (let index = 0; index < wordCount; index += 1) {
    const word = randomChoice(EFF_WORDLIST);
    words.push(options.capitalize ? word.charAt(0).toUpperCase() + word.slice(1) : word);
  }

  if (options.includeNumber) {
    const targetIndex = randomInt(wordCount);
    words[targetIndex] = `${words[targetIndex]}${randomInt(10)}`;
  }

  return words.join(options.separator);
}
