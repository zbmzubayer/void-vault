/**
 * Idle auto-lock tracker.
 *
 * Framework-agnostic inactivity countdown used by the vault shell: fires a
 * callback after a configurable period without user activity. Activity is
 * pointer/keyboard input plus returning to a visible tab. While the tab is
 * hidden the countdown is paused and the callback fires immediately on return
 * if the timeout elapsed in the meantime. `useIdleTimeout` is the React
 * binding used by AppShell.
 *
 * The tracker is deliberately DOM-optional: timing semantics are driven through
 * `notifyActivity` / `notifyVisibilityChange` and an injectable `isHidden`, so
 * tests can run headless under fake timers while `start()` attaches the real
 * window/document listeners in the browser.
 */

import { useEffect, useRef } from "react";

export const DEFAULT_IDLE_TIMEOUT_MINUTES = 10;

const POINTER_MOVE_THROTTLE_MS = 5_000;
const MS_PER_MINUTE = 60_000;

export interface IdleTrackerOptions {
  timeoutMs: number;
  /** Clock override (defaults to `Date.now`). */
  now?: () => number;
  /** Tab-hidden override (defaults to `document.visibilityState`). */
  isHidden?: () => boolean;
}

export interface IdleTracker {
  /** Attaches activity listeners and begins the countdown. */
  start: () => void;
  /** Clears the countdown and detaches all listeners. */
  stop: () => void;
  /** Restarts the countdown from the full timeout. */
  reset: () => void;
  /** Signals user activity; restarts the countdown unless the tab is hidden. */
  notifyActivity: () => void;
  /** Re-evaluates tab visibility; call on `visibilitychange`. */
  notifyVisibilityChange: () => void;
}

function defaultIsHidden(): boolean {
  return typeof document !== "undefined" && document.visibilityState === "hidden";
}

export function createIdleTracker(
  callback: () => void,
  { timeoutMs, now = Date.now, isHidden = defaultIsHidden }: IdleTrackerOptions
): IdleTracker {
  let timer: ReturnType<typeof setTimeout> | null = null;
  let startedAt = 0;
  let remainingMs = timeoutMs;
  let paused = false;
  let running = false;
  let detachListeners: (() => void) | null = null;

  function clearTimer(): void {
    if (timer !== null) {
      clearTimeout(timer);
      timer = null;
    }
  }

  function schedule(ms: number): void {
    clearTimer();
    remainingMs = ms;
    startedAt = now();
    const win = typeof window === "undefined" ? undefined : window;
    timer = (win ? win.setTimeout : setTimeout)(callback, ms);
  }

  function notifyActivity(): void {
    if (!running || isHidden()) {
      return;
    }
    schedule(timeoutMs);
  }

  function notifyVisibilityChange(): void {
    if (!running) {
      return;
    }
    if (isHidden()) {
      if (!paused) {
        paused = true;
        remainingMs = Math.max(0, remainingMs - (now() - startedAt));
        startedAt = now();
        clearTimer();
      }
      return;
    }
    if (!paused) {
      return;
    }
    paused = false;
    remainingMs = Math.max(0, remainingMs - (now() - startedAt));
    if (remainingMs === 0) {
      callback();
    } else {
      schedule(remainingMs);
    }
  }

  function attachListeners(): () => void {
    const win = typeof window === "undefined" ? undefined : window;
    const doc = typeof document === "undefined" ? undefined : document;
    if (!win || !doc) {
      return () => {};
    }

    let lastPointerMoveAt = 0;
    const handlePointerMove = () => {
      const at = now();
      if (at - lastPointerMoveAt < POINTER_MOVE_THROTTLE_MS) {
        return;
      }
      lastPointerMoveAt = at;
      notifyActivity();
    };
    const handleVisibilityChange = () => notifyVisibilityChange();

    win.addEventListener("pointerdown", notifyActivity);
    win.addEventListener("keydown", notifyActivity);
    win.addEventListener("wheel", notifyActivity);
    win.addEventListener("pointermove", handlePointerMove);
    doc.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      win.removeEventListener("pointerdown", notifyActivity);
      win.removeEventListener("keydown", notifyActivity);
      win.removeEventListener("wheel", notifyActivity);
      win.removeEventListener("pointermove", handlePointerMove);
      doc.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }

  return {
    start() {
      if (running) {
        return;
      }
      running = true;
      detachListeners = attachListeners();
      if (isHidden()) {
        paused = true;
        startedAt = now();
        remainingMs = timeoutMs;
      } else {
        schedule(timeoutMs);
      }
    },
    stop() {
      if (!running) {
        return;
      }
      running = false;
      paused = false;
      clearTimer();
      detachListeners?.();
      detachListeners = null;
    },
    reset: notifyActivity,
    notifyActivity,
    notifyVisibilityChange,
  };
}

export interface UseIdleTimeoutOptions {
  timeoutMinutes?: number;
  enabled?: boolean;
}

/**
 * Fires `callback` after `timeoutMinutes` (default 10) of inactivity. When
 * `enabled` is false the tracker is stopped and its listeners detached — the
 * vault uses this so the countdown only runs while the vault is unlocked.
 */
export function useIdleTimeout(callback: () => void, options: UseIdleTimeoutOptions = {}): void {
  const { timeoutMinutes = DEFAULT_IDLE_TIMEOUT_MINUTES, enabled = true } = options;
  const callbackRef = useRef(callback);

  useEffect(() => {
    callbackRef.current = callback;
  });

  useEffect(() => {
    if (!enabled) {
      return;
    }
    const tracker = createIdleTracker(() => callbackRef.current(), {
      timeoutMs: timeoutMinutes * MS_PER_MINUTE,
    });
    tracker.start();
    return () => tracker.stop();
  }, [enabled, timeoutMinutes]);
}
