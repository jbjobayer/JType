export interface LiveMetrics {
  grossWpm: number;
  netWpm: number;
  cpm: number;
  accuracy: number;
  correctChars: number;
  incorrectChars: number;
  omittedChars: number;
  omittedWords: number;
  totalTyped: number;
}

/**
 * Splits a string into user-perceived grapheme clusters when supported,
 * improving rendering and comparison safety for Bengali conjuncts/vowel marks.
 */
export function splitGraphemes(text: string): string[] {
  if (typeof Intl !== 'undefined' && 'Segmenter' in Intl) {
    const segmenter = new Intl.Segmenter(undefined, { granularity: 'grapheme' });
    return Array.from(segmenter.segment(text), (part) => part.segment);
  }
  return Array.from(text);
}

/**
 * Computes typing metrics using standard 5-character word equivalence.
 */
export function calculateTypingMetrics(
  target: string,
  typed: string,
  elapsedSec: number,
  errorPenaltyChars = 5
): LiveMetrics {
  const safeSec = Math.max(elapsedSec, 0.5);
  const minutes = safeSec / 60;

  let correctChars = 0;
  let incorrectChars = 0;

  const targetChars = Array.from(target);
  const typedChars = Array.from(typed);

  for (let i = 0; i < typedChars.length; i++) {
    if (i < targetChars.length && typedChars[i] === targetChars[i]) {
      correctChars++;
    } else {
      incorrectChars++;
    }
  }

  const totalTyped = typedChars.length;
  const omittedChars = Math.max(0, targetChars.length - typedChars.length);

  const targetWords = target.trim().length > 0 ? target.trim().split(/\s+/) : [];
  const typedWords = typed.trim().length > 0 ? typed.trim().split(/\s+/) : [];
  const omittedWords = Math.max(0, targetWords.length - typedWords.length);

  const grossWpm = Math.max(0, Math.round((totalTyped / 5) / minutes));
  const penaltyUnits = (incorrectChars * errorPenaltyChars) / 5;
  const netWpm = Math.max(0, Math.round((totalTyped / 5 - penaltyUnits) / minutes));
  const cpm = Math.max(0, Math.round(correctChars / minutes));
  const accuracy =
    totalTyped === 0 ? 100 : Math.max(0, Math.min(100, Math.round((correctChars / totalTyped) * 100)));

  return {
    grossWpm,
    netWpm,
    cpm,
    accuracy,
    correctChars,
    incorrectChars,
    omittedChars,
    omittedWords,
    totalTyped,
  };
}

export function formatDuration(seconds: number): string {
  const clamped = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export function formatTotalTime(totalSeconds: number): string {
  if (totalSeconds < 60) return `${Math.round(totalSeconds)}s`;
  const hours = Math.floor(totalSeconds / 3600);
  const mins = Math.floor((totalSeconds % 3600) / 60);
  if (hours === 0) return `${mins}m`;
  return `${hours}h ${mins}m`;
}
