import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  calculateTypingMetrics,
  normalizeUnicode,
  type LiveMetrics,
} from '../utils/typingMetrics';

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
  const normalizedTarget = useMemo(() => normalizeUnicode(targetText), [targetText]);

  const [typed, setTyped] = useState('');
  const [status, setStatus] = useState<SessionStatus>('idle');
  const [elapsedSec, setElapsedSec] = useState(0);
  const [compositionText, setCompositionText] = useState('');
  const [isComposing, setIsComposing] = useState(false);

  // Synchronous ref avoids stale React state when IME fires compositionend + input back-to-back
  const isComposingRef = useRef(false);
  const startedAtRef = useRef<number | null>(null);
  const lastKeyTimeRef = useRef<number | null>(null);
  const perKeyStatsRef = useRef<Record<string, { attempts: number; errors: number; totalTimeMs: number }>>({});
  const finishedRef = useRef(false);
  const typedRef = useRef('');
  typedRef.current = typed;

  const targetCharsRef = useRef<string[]>([]);
  targetCharsRef.current = Array.from(normalizedTarget);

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
        timeLimitSec !== null
          ? Math.min(timeLimitSec, Math.max(computedElapsed, 0.5))
          : Math.max(computedElapsed, 0.5);
      setElapsedSec(cappedElapsed);
      setStatus('finished');
      setCompositionText('');
      isComposingRef.current = false;
      setIsComposing(false);

      const cleanTyped = normalizeUnicode(finalTyped);
      const metrics = calculateTypingMetrics(
        normalizedTarget,
        cleanTyped,
        cappedElapsed,
        errorPenaltyChars
      );
      onFinishRef.current?.({
        typed: cleanTyped,
        elapsedSec: cappedElapsed,
        metrics,
        perKeyStats: { ...perKeyStatsRef.current },
      });
    },
    [errorPenaltyChars, normalizedTarget, timeLimitSec]
  );

  const reset = useCallback(() => {
    setTyped('');
    setStatus('idle');
    setElapsedSec(0);
    setCompositionText('');
    setIsComposing(false);
    isComposingRef.current = false;
    startedAtRef.current = null;
    lastKeyTimeRef.current = null;
    perKeyStatsRef.current = {};
    finishedRef.current = false;
  }, []);

  useEffect(() => {
    reset();
  }, [normalizedTarget, timeLimitSec, reset]);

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

  const startTimerIfNeeded = useCallback((hasContent: boolean) => {
    if (!startedAtRef.current && hasContent) {
      const now = performance.now();
      startedAtRef.current = now;
      lastKeyTimeRef.current = now;
      setStatus('running');
    }
  }, []);

  const handleCompositionStart = useCallback(() => {
    isComposingRef.current = true;
    setIsComposing(true);
    setCompositionText('');
  }, []);

  const handleCompositionUpdate = useCallback(
    (data: string) => {
      isComposingRef.current = true;
      setCompositionText(data);
      startTimerIfNeeded(data.length > 0);
    },
    [startTimerIfNeeded]
  );

  const handleInput = useCallback(
    (rawNextValue: string, composingNow?: boolean) => {
      if (finishedRef.current) return;
      const activeComposing = composingNow ?? isComposingRef.current;

      // Never normalize, truncate, or strip characters while an IME composition is active
      if (activeComposing) {
        startTimerIfNeeded(rawNextValue.length > 0);
        setTyped(rawNextValue);
        return;
      }

      const prevNorm = normalizeUnicode(typedRef.current);
      const nextNorm = normalizeUnicode(rawNextValue);
      const now = performance.now();

      startTimerIfNeeded(nextNorm.length > 0);

      // Update per-key accuracy using normalized Unicode code points after composition commits
      const prevChars = Array.from(prevNorm);
      const nextChars = Array.from(nextNorm);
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

      // Preserve complete IME output without slicing mid-conjunct; only cap untimed completion after commit
      const maxLen = targetChars.length;
      setTyped(rawNextValue);

      if (nextChars.length >= maxLen && maxLen > 0) {
        finalize(nextNorm);
      }
    },
    [finalize, startTimerIfNeeded]
  );

  const handleCompositionEnd = useCallback(
    (committedValue: string) => {
      isComposingRef.current = false;
      setIsComposing(false);
      setCompositionText('');
      handleInput(committedValue, false);
    },
    [handleInput]
  );

  const metrics = calculateTypingMetrics(
    normalizedTarget,
    typed,
    Math.max(elapsedSec, 0.5),
    errorPenaltyChars
  );

  const remainingSec =
    timeLimitSec !== null ? Math.max(0, Math.ceil(timeLimitSec - elapsedSec)) : null;

  return {
    normalizedTarget,
    typed,
    status,
    elapsedSec,
    remainingSec,
    metrics,
    isComposing,
    compositionText,
    handleCompositionStart,
    handleCompositionUpdate,
    handleCompositionEnd,
    handleInput,
    reset,
    finishNow: () => finalize(typedRef.current),
  };
}
