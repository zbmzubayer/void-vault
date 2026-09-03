"use client";

/**
 * Session-local generation history. In-memory only: capped at 10 entries,
 * never persisted, cleared when the vault locks. Shared across generator
 * surfaces via a tiny external store.
 */

export interface GeneratorHistoryEntry {
  value: string;
  createdAt: number;
}

export const GENERATOR_HISTORY_LIMIT = 10;

let entries: GeneratorHistoryEntry[] = [];
const listeners = new Set<() => void>();

function emit(): void {
  for (const listener of listeners) {
    listener();
  }
}

export function recordGeneration(value: string): void {
  if (entries[0]?.value === value) {
    return;
  }
  entries = [{ value, createdAt: Date.now() }, ...entries].slice(0, GENERATOR_HISTORY_LIMIT);
  emit();
}

export function clearGeneratorHistory(): void {
  if (entries.length === 0) {
    return;
  }
  entries = [];
  emit();
}

export function removeGeneration(entry: GeneratorHistoryEntry): void {
  const index = entries.findIndex(
    (item) => item.createdAt === entry.createdAt && item.value === entry.value
  );
  if (index === -1) {
    return;
  }
  entries = [...entries.slice(0, index), ...entries.slice(index + 1)];
  emit();
}

export function getGeneratorHistory(): GeneratorHistoryEntry[] {
  return entries;
}

export function subscribeGeneratorHistory(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function formatRelativeTime(timestamp: number): string {
  const seconds = Math.max(0, Math.floor((Date.now() - timestamp) / 1000));
  if (seconds < 10) {
    return "just now";
  }
  if (seconds < 60) {
    return `${seconds}s ago`;
  }
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) {
    return `${minutes}m ago`;
  }
  const hours = Math.floor(minutes / 60);
  if (hours < 24) {
    return `${hours}h ago`;
  }
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}
