import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { createIdleTracker } from "./idle-timeout";

const TIMEOUT_MS = 10 * 60 * 1000; // matches the 10-minute default
const MINUTE = 60 * 1000;

function createTracker(onIdle: () => void, isHidden: () => boolean = () => false) {
  return createIdleTracker(onIdle, { timeoutMs: TIMEOUT_MS, isHidden });
}

describe("createIdleTracker", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("fires the callback after the timeout with no activity", () => {
    const onIdle = vi.fn();
    createTracker(onIdle).start();

    vi.advanceTimersByTime(TIMEOUT_MS - 1);
    expect(onIdle).not.toHaveBeenCalled();

    vi.advanceTimersByTime(1);
    expect(onIdle).toHaveBeenCalledTimes(1);
  });

  it("does not fire again after firing until activity restarts the countdown", () => {
    const onIdle = vi.fn();
    const tracker = createTracker(onIdle);
    tracker.start();

    vi.advanceTimersByTime(TIMEOUT_MS);
    expect(onIdle).toHaveBeenCalledTimes(1);

    vi.advanceTimersByTime(TIMEOUT_MS * 2);
    expect(onIdle).toHaveBeenCalledTimes(1);

    tracker.notifyActivity();
    vi.advanceTimersByTime(TIMEOUT_MS);
    expect(onIdle).toHaveBeenCalledTimes(2);
  });

  it("resets the countdown on activity", () => {
    const onIdle = vi.fn();
    const tracker = createTracker(onIdle);
    tracker.start();

    vi.advanceTimersByTime(TIMEOUT_MS - MINUTE);
    tracker.notifyActivity();

    // 9 minutes since activity — still under the timeout.
    vi.advanceTimersByTime(TIMEOUT_MS - MINUTE);
    expect(onIdle).not.toHaveBeenCalled();

    vi.advanceTimersByTime(MINUTE);
    expect(onIdle).toHaveBeenCalledTimes(1);
  });

  it("does not fire while hidden before the timeout", () => {
    const onIdle = vi.fn();
    let hidden = false;
    const tracker = createTracker(onIdle, () => hidden);
    tracker.start();

    vi.advanceTimersByTime(5 * MINUTE);
    hidden = true;
    tracker.notifyVisibilityChange();

    vi.advanceTimersByTime(60 * MINUTE);
    expect(onIdle).not.toHaveBeenCalled();
  });

  it("fires immediately on return to visible when the pause already exceeded the timeout", () => {
    const onIdle = vi.fn();
    let hidden = false;
    const tracker = createTracker(onIdle, () => hidden);
    tracker.start();

    vi.advanceTimersByTime(5 * MINUTE);
    hidden = true;
    tracker.notifyVisibilityChange();

    vi.advanceTimersByTime(60 * MINUTE);
    expect(onIdle).not.toHaveBeenCalled();

    hidden = false;
    tracker.notifyVisibilityChange();
    expect(onIdle).toHaveBeenCalledTimes(1);
  });

  it("resumes with the remaining time when the pause was shorter than the timeout", () => {
    const onIdle = vi.fn();
    let hidden = false;
    const tracker = createTracker(onIdle, () => hidden);
    tracker.start();

    vi.advanceTimersByTime(5 * MINUTE); // 5 minutes remaining
    hidden = true;
    tracker.notifyVisibilityChange();
    vi.advanceTimersByTime(2 * MINUTE); // 2 hidden minutes
    hidden = false;
    tracker.notifyVisibilityChange();

    vi.advanceTimersByTime(2 * MINUTE); // 3 minutes remaining
    expect(onIdle).not.toHaveBeenCalled();

    vi.advanceTimersByTime(MINUTE);
    expect(onIdle).toHaveBeenCalledTimes(1);
  });

  it("ignores activity while hidden", () => {
    const onIdle = vi.fn();
    let hidden = false;
    const tracker = createTracker(onIdle, () => hidden);
    tracker.start();

    hidden = true;
    tracker.notifyVisibilityChange();
    vi.advanceTimersByTime(3 * MINUTE);
    tracker.notifyActivity();
    tracker.notifyActivity();
    vi.advanceTimersByTime(3 * MINUTE);

    hidden = false;
    tracker.notifyVisibilityChange();
    // Hidden for 6 minutes total: 4 minutes of inactivity should remain.
    vi.advanceTimersByTime(3 * MINUTE);
    expect(onIdle).not.toHaveBeenCalled();

    vi.advanceTimersByTime(MINUTE);
    expect(onIdle).toHaveBeenCalledTimes(1);
  });

  it("stop() prevents the callback from firing", () => {
    const onIdle = vi.fn();
    const tracker = createTracker(onIdle);
    tracker.start();

    vi.advanceTimersByTime(5 * MINUTE);
    tracker.stop();
    vi.advanceTimersByTime(TIMEOUT_MS * 2);
    expect(onIdle).not.toHaveBeenCalled();
  });

  it("reset() restarts the countdown", () => {
    const onIdle = vi.fn();
    const tracker = createTracker(onIdle);
    tracker.start();

    vi.advanceTimersByTime(TIMEOUT_MS - MINUTE);
    tracker.reset();
    vi.advanceTimersByTime(TIMEOUT_MS - MINUTE);
    expect(onIdle).not.toHaveBeenCalled();

    vi.advanceTimersByTime(MINUTE);
    expect(onIdle).toHaveBeenCalledTimes(1);
  });
});
