import { z } from "zod";

/**
 * Persistence for generator *settings* (never generated values). Settings are
 * convenience metadata, not secrets, so localStorage is appropriate — this
 * matches the per-client persistence used by other password managers. History
 * stays in-memory only.
 */

export const GENERATOR_SETTINGS_STORAGE_KEY = "void-vault:generator-settings:v1";

const generatorSettingsSchema = z.object({
  mode: z.enum(["password", "passphrase"]),
  length: z.number().int().min(8).max(64),
  lowercase: z.boolean(),
  uppercase: z.boolean(),
  digits: z.boolean(),
  symbols: z.boolean(),
  symbolSet: z.enum(["safe", "extended"]),
  excludeAmbiguous: z.boolean(),
  wordCount: z.number().int().min(4).max(10),
  separator: z.enum(["-", " ", ".", ",", ""]),
  capitalize: z.boolean(),
  includeNumber: z.boolean(),
});

export type GeneratorSettings = z.infer<typeof generatorSettingsSchema>;

export const DEFAULT_GENERATOR_SETTINGS: GeneratorSettings = {
  mode: "password",
  length: 20,
  lowercase: true,
  uppercase: true,
  digits: true,
  symbols: true,
  symbolSet: "safe",
  excludeAmbiguous: false,
  wordCount: 6,
  separator: "-",
  capitalize: false,
  includeNumber: false,
};

function defaultStorage(): Storage | undefined {
  return typeof globalThis.localStorage === "undefined" ? undefined : globalThis.localStorage;
}

/** Returns the stored settings, or null when absent/corrupt/invalid. */
export function loadGeneratorSettings(
  storage: Storage | undefined = defaultStorage()
): GeneratorSettings | null {
  if (!storage) {
    return null;
  }
  try {
    const raw = storage.getItem(GENERATOR_SETTINGS_STORAGE_KEY);
    if (!raw) {
      return null;
    }
    const parsed = generatorSettingsSchema.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}

/** Best-effort save; storage failures (quota, private mode) are ignored. */
export function saveGeneratorSettings(
  settings: GeneratorSettings,
  storage: Storage | undefined = defaultStorage()
): void {
  if (!storage) {
    return;
  }
  try {
    storage.setItem(GENERATOR_SETTINGS_STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // Settings persistence is best-effort.
  }
}
