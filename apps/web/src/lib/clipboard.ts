"use client";

/**
 * Clipboard helpers following the vault's copy convention:
 * write, then best-effort auto-clear after a delay — only if the clipboard
 * still holds what we wrote (read-before-write compare). Permission denials
 * are tolerated silently.
 */

const DEFAULT_CLEAR_DELAY_MS = 30_000;

/**
 * Copies `text` to the clipboard and schedules an auto-clear after
 * `clearDelayMs`. The clear is skipped if the clipboard content changed in
 * the meantime (e.g. the user copied something else).
 */
export async function copyWithAutoClear(
  text: string,
  clearDelayMs = DEFAULT_CLEAR_DELAY_MS
): Promise<void> {
  await navigator.clipboard.writeText(text);

  window.setTimeout(() => {
    clearIfUnchanged(text);
  }, clearDelayMs);
}

async function clearIfUnchanged(text: string): Promise<void> {
  try {
    const current = await navigator.clipboard.readText();
    if (current === text) {
      await navigator.clipboard.writeText("");
    }
  } catch {
    // Clipboard read denied or unavailable — never clear blindly, never throw.
  }
}
