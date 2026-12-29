import { useCallback, useEffect, useRef, useState } from 'react';
import { calculateTypingMetrics, type LiveMetrics } from '../utils/typingMetrics';

export type SessionStatus = 'idle' | 'running' | 'finished';

interface UseTypingSessionOptions {
  targetText: string;
  /** Time limit in seconds, or null for untimed / word-completion mode */
  timeLimitSec: number | null;
  errorPenaltyChars?: number;
  onFinish?: (payload: {
    typed: string;
    elapsedSec: number;
    metrics: LiveMetrics;
    perKeyStats: Record<string, { attempts: number; errors: number; totalTimeMs: number }>;
  }) => void;
}

export function useTypingSession({
  targetText,
  timeLimitSec,
  errorPenaltyChars = 5,
  onFinish,
}: UseTypingSessionOptions) {
  const [typed, setTyped] = useState('');
  const [status, setStatus] = useState<SessionStatus>('idle');
  const [elapsedSec, setElapsedSec] = useState(0);
  const [isComposing, setIsComposing] = useState(false);

  const startedAtRef = useRef<number | null>(null);
  const lastKeyTimeRef = useRef<number | null>(null);
  const perKeyStatsRef = useRef<Record<string, { attempts: number; errors: number; totalTimeMs: number }>>({});
  const finishedRef = useRef(false);
  const typedRef = useRef('');
  typedRef.current = typed;

  const targetCharsRef = useRef<string[]>([]);
  targetCharsRef.current = Array.from(targetText);

  const onFinishRef = useRef(onFinish);
  onFinishRef.current = onFinish;

  const finalize = useCallback(
    (finalTyped: string, finalElapsed?: number) => {
      if (finishedRef.current) return;
      finishedRef.current = true;
      const computedElapsed =
        finalElapsed !== undefined
          ? finalElapsed
          : startedAtRef.current
          ? (performance.now() - startedAtRef.current) / 1000
          : 0.5;
      const cappedElapsed =
        timeLimitSec !== null ? Math.min(timeLimitSec, Math.max(computedElapsed, 0.5)) : Math.max(computedElapsed, 0.5);
      setElapsedSec(cappedElapsed);
      setStatus('finished');

      const metrics = calculateTypingMetrics(targetText, finalTyped, cappedElapsed, errorPenaltyChars);
      onFinishRef.current?.({
        typed: finalTyped,
        elapsedSec: cappedElapsed,
        metrics,
        perKeyStats: { ...perKeyStatsRef.current },
      });
    },
    [errorPenaltyChars, targetText, timeLimitSec]
  );

  const reset = useCallback(() => {
    setTyped('');
    setStatus('idle');
    setElapsedSec(0);
    setIsComposing(false);
    startedAtRef.current = null;
    lastKeyTimeRef.current = null;
    perKeyStatsRef.current = {};
    finishedRef.current = false;
  }, []);

  // Reset whenever targetText or timeLimitSec changes
  useEffect(() => {
    reset();
  }, [targetText, timeLimitSec, reset]);

  // High-precision timer tick
  useEffect(() => {
    if (status !== 'running') return;
    const interval = window.setInterval(() => {
      if (!startedAtRef.current) return;
      const elapsed = (performance.now() - startedAtRef.current) / 1000;
      if (timeLimitSec !== null && elapsed >= timeLimitSec) {
        finalize(typedRef.current, timeLimitSec);
      } else {
        setElapsedSec(elapsed);
      }
    }, 100);
    return () => window.clearInterval(interval);
  }, [status, timeLimitSec, finalize]);

  const handleInput = useCallback(
    (nextValue: string, composingNow = false) => {
      if (status === 'finished') return;

      const prevValue = typedRef.current;
      const now = performance.now();

      if (status === 'idle' && nextValue.length > 0) {
        startedAtRef.current = now;
        lastKeyTimeRef.current = now;
        setStatus('running');
      }

      // Track per-key accuracy on newly appended characters (outside active IME composition)
      if (!composingNow) {
        const prevChars = Array.from(prevValue);
        const nextChars = Array.from(nextValue);
        const targetChars = targetCharsRef.current;
        if (nextChars.length > prevChars.length) {
          const dt = lastKeyTimeRef.current ? Math.min(2000, now - lastKeyTimeRef.current) : 180;
          for (let i = prevChars.length; i < nextChars.length; i++) {
            const expected = targetChars[i];
            if (!expected || expected === ' ') continue;
            const key = expected.toLowerCase();
            const entry = perKeyStatsRef.current[key] ?? { attempts: 0, errors: 0, totalTimeMs: 0 };
            entry.attempts += 1;
            if (nextChars[i] !== expected) entry.errors += 1;
            entry.totalTimeMs += dt;
            perKeyStatsRef.current[key] = entry;
          }
          lastKeyTimeRef.current = now;
        }
      }

      // Prevent typing far beyond target in untimed mode
      const maxLen = targetCharsRef.current.length;
      const nextCharsAll = Array.from(nextValue);
      const clamped =
        timeLimitSec === null && nextCharsAll.length > maxLen
          ? nextCharsAll.slice(0, maxLen).join('')
          : nextValue;

      setTyped(clamped);

      // Auto-complete when full passage/words are typed (unless waiting on composition)
      if (!composingNow && Array.from(clamped).length >= maxLen && maxLen > 0) {
        finalize(clamped);
      }
    },
    [status, timeLimitSec, finalize]
  );

  const metrics = calculateTypingMetrics(
    targetText,
    typed,
    Math.max(elapsedSec, 0.5),
    errorPenaltyChars
  );

  const remainingSec =
    timeLimitSec !== null ? Math.max(0, Math.ceil(timeLimitSec - elapsedSec)) : null;

  return {
    typed,
    status,
    elapsedSec,
    remainingSec,
    metrics,
    isComposing,
    setIsComposing,
    handleInput,
    reset,
    finishNow: () => finalize(typedRef.current),
  };
}
