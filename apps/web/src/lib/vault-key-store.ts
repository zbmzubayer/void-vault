/**
 * In-memory custody of the unwrapped vault key.
 *
 * The key is a non-extractable CryptoKey held in a module-level variable —
 * never written to localStorage, sessionStorage, or IndexedDB. A page reload
 * therefore always locks the vault; the user unlocks it with their master
 * password via the /auth/keys flow.
 */

let vaultKey: CryptoKey | null = null;
const listeners = new Set<() => void>();

export function getVaultKey(): CryptoKey | null {
  return vaultKey;
}

export function setVaultKey(key: CryptoKey): void {
  vaultKey = key;
  notify();
}

export function clearVaultKey(): void {
  vaultKey = null;
  notify();
}

export function subscribeVaultKey(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function notify(): void {
  for (const listener of listeners) {
    listener();
  }
}
