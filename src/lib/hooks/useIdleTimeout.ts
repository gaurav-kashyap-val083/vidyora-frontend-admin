import { useCallback, useEffect, useRef, useState } from 'react';

const ACTIVITY_EVENTS = ['pointerdown', 'keydown', 'scroll', 'visibilitychange'] as const;

export interface UseIdleTimeoutOptions {
  idleMs: number;
  /** The warning opens this long before the timeout fires. */
  warningMs: number;
  onTimeout: () => void;
  enabled?: boolean;
  /** Poll interval; exposed so tests can run quickly. */
  tickMs?: number;
}

export interface IdleTimeoutState {
  warning: boolean;
  remainingMs: number;
  /** Explicit "Stay signed in": activity is ignored while the warning is open. */
  stay: () => void;
}

export function useIdleTimeout({
  idleMs,
  warningMs,
  onTimeout,
  enabled = true,
  tickMs = 1000,
}: UseIdleTimeoutOptions): IdleTimeoutState {
  const lastActivity = useRef(Date.now());
  const fired = useRef(false);
  const warningRef = useRef(false);
  const onTimeoutRef = useRef(onTimeout);
  const [warning, setWarning] = useState(false);
  const [remainingMs, setRemainingMs] = useState(idleMs);

  useEffect(() => {
    onTimeoutRef.current = onTimeout;
  }, [onTimeout]);

  const stay = useCallback(() => {
    lastActivity.current = Date.now();
    fired.current = false;
    warningRef.current = false;
    setWarning(false);
    setRemainingMs(idleMs);
  }, [idleMs]);

  useEffect(() => {
    if (!enabled) return;
    lastActivity.current = Date.now();
    fired.current = false;

    const onActivity = () => {
      if (!warningRef.current) lastActivity.current = Date.now();
    };
    ACTIVITY_EVENTS.forEach((name) => window.addEventListener(name, onActivity, { passive: true }));

    const timer = window.setInterval(() => {
      const left = idleMs - (Date.now() - lastActivity.current);
      if (left <= 0) {
        if (!fired.current) {
          fired.current = true;
          onTimeoutRef.current();
        }
        setRemainingMs(0);
        return;
      }
      const inWarning = left <= warningMs;
      warningRef.current = inWarning;
      setWarning(inWarning);
      setRemainingMs(left);
    }, tickMs);

    return () => {
      window.clearInterval(timer);
      ACTIVITY_EVENTS.forEach((name) => window.removeEventListener(name, onActivity));
    };
  }, [enabled, idleMs, warningMs, tickMs]);

  return { warning, remainingMs, stay };
}
