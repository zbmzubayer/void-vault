import { useEffect, useState } from "react";

import { generateTotp, type ParsedTotp } from "./totp";

export interface UseTotpCodeResult {
  /** Current code, `null` until the first generation resolves. */
  code: string | null;
  /** Seconds remaining in the current period, `null` before the first tick. */
  secondsLeft: number | null;
}

/**
 * Live TOTP code on a 1s ticker: generates immediately, then re-generates every
 * second (cancelled on unmount or when `parsed` changes). Accepts `null` for
 * unparseable secrets, in which case the ticker stays idle.
 */
export function useTotpCode(parsed: ParsedTotp | null): UseTotpCodeResult {
  const [code, setCode] = useState<string | null>(null);
  const [secondsLeft, setSecondsLeft] = useState<number | null>(null);

  useEffect(() => {
    if (!parsed) return;

    let cancelled = false;
    const period = parsed.period;

    const tick = async () => {
      const value = await generateTotp(parsed);
      if (cancelled) return;
      setCode(value);
      setSecondsLeft(period - (Math.floor(Date.now() / 1000) % period));
    };

    void tick();
    const interval = window.setInterval(() => void tick(), 1000);
    return () => {
      cancelled = true;
      window.clearInterval(interval);
    };
  }, [parsed]);

  return { code, secondsLeft };
}
