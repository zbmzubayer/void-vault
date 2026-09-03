import { describe, expect, it } from "vitest";

import {
  DEFAULT_GENERATOR_SETTINGS,
  GENERATOR_SETTINGS_STORAGE_KEY,
  type GeneratorSettings,
  loadGeneratorSettings,
  saveGeneratorSettings,
} from "./settings-storage";

function createMemoryStorage(): Storage {
  const map = new Map<string, string>();
  return {
    get length() {
      return map.size;
    },
    clear: () => map.clear(),
    getItem: (key) => map.get(key) ?? null,
    key: (index) => [...map.keys()][index] ?? null,
    removeItem: (key) => {
      map.delete(key);
    },
    setItem: (key, value) => {
      map.set(key, String(value));
    },
  } as Storage;
}

describe("generator settings storage", () => {
  it("round-trips settings through storage", () => {
    const storage = createMemoryStorage();
    const settings: GeneratorSettings = {
      ...DEFAULT_GENERATOR_SETTINGS,
      mode: "passphrase",
      length: 32,
      symbolSet: "extended",
      excludeAmbiguous: true,
      wordCount: 8,
      separator: " ",
      capitalize: true,
      includeNumber: true,
    };
    saveGeneratorSettings(settings, storage);
    expect(loadGeneratorSettings(storage)).toEqual(settings);
  });

  it("returns null when nothing is stored", () => {
    expect(loadGeneratorSettings(createMemoryStorage())).toBeNull();
  });

  it("returns null for corrupted JSON", () => {
    const storage = createMemoryStorage();
    storage.setItem(GENERATOR_SETTINGS_STORAGE_KEY, "{not json");
    expect(loadGeneratorSettings(storage)).toBeNull();
  });

  it("returns null when values violate the schema", () => {
    const storage = createMemoryStorage();
    storage.setItem(
      GENERATOR_SETTINGS_STORAGE_KEY,
      JSON.stringify({ ...DEFAULT_GENERATOR_SETTINGS, length: 999 })
    );
    expect(loadGeneratorSettings(storage)).toBeNull();
  });

  it("returns null for an unknown separator", () => {
    const storage = createMemoryStorage();
    storage.setItem(
      GENERATOR_SETTINGS_STORAGE_KEY,
      JSON.stringify({ ...DEFAULT_GENERATOR_SETTINGS, separator: "|" })
    );
    expect(loadGeneratorSettings(storage)).toBeNull();
  });

  it("handles missing storage gracefully", () => {
    expect(loadGeneratorSettings(undefined)).toBeNull();
    expect(() => saveGeneratorSettings(DEFAULT_GENERATOR_SETTINGS, undefined)).not.toThrow();
  });

  it("ignores storage write failures", () => {
    const failing = createMemoryStorage();
    failing.setItem = () => {
      throw new Error("quota exceeded");
    };
    expect(() => saveGeneratorSettings(DEFAULT_GENERATOR_SETTINGS, failing)).not.toThrow();
  });
});
