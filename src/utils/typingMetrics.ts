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
 * Canonicalizes Unicode text for fair, accurate English & Bengali comparison.
 * - Converts decomposed vowel pairs (e.g., ে + া -> ো, ে + ৗ -> ৌ) via NFC.
 * - Normalizes nukta letters (য়, ড়, ঢ়) identically across Avro, Bijoy Unicode,
 *   Windows, macOS, Linux, and mobile IMEs.
 * - Strips stray invisible BOM/zero-width spaces without removing intentional
 *   ZWJ (U+200D) used in Bengali conjunct forms such as র‍্য.
 */
export function normalizeUnicode(text: string): string {
  return text
    .replace(/\uFEFF|\u200B/g, '')
    .normalize('NFC');
}

/**
 * Splits a string into user-perceived grapheme clusters when supported.
 * Never use this to isolate Bengali code points inside separate inline-block spans,
 * because splitting breaks OpenType conjunct/vowel shaping.
 */
export function splitGraphemes(text: string): string[] {
  const normalized = normalizeUnicode(text);
  if (typeof Intl !== 'undefined' && 'Segmenter' in Intl) {
    const segmenter = new Intl.Segmenter('bn', { granularity: 'grapheme' });
    return Array.from(segmenter.segment(normalized), (part) => part.segment);
  }
  return Array.from(normalized);
}

/**
 * Computes typing metrics using normalized Unicode strings and standard 5-character word equivalence.
 */
export function calculateTypingMetrics(
  target: string,
  typed: string,
  elapsedSec: number,
  errorPenaltyChars = 5
): LiveMetrics {
  const safeSec = Math.max(elapsedSec, 0.5);
  const minutes = safeSec / 60;

  const normTarget = normalizeUnicode(target);
  const normTyped = normalizeUnicode(typed);

  let correctChars = 0;
  let incorrectChars = 0;

  const targetChars = Array.from(normTarget);
  const typedChars = Array.from(normTyped);

  for (let i = 0; i < typedChars.length; i++) {
    if (i < targetChars.length && typedChars[i] === targetChars[i]) {
      correctChars++;
    } else {
      incorrectChars++;
    }
  }

  const totalTyped = typedChars.length;
  const omittedChars = Math.max(0, targetChars.length - typedChars.length);

  const targetWords = normTarget.trim().length > 0 ? normTarget.trim().split(/\s+/) : [];
  const typedWords = normTyped.trim().length > 0 ? normTyped.trim().split(/\s+/) : [];
  const omittedWords = Math.max(0, targetWords.length - typedWords.length);

  const grossWpm = Math.max(0, Math.round((totalTyped / 5) / minutes));
  const penaltyUnits = (incorrectChars * errorPenaltyChars) / 5;
  const netWpm = Math.max(0, Math.round((totalTyped / 5 - penaltyUnits) / minutes));
  const cpm = Math.max(0, Math.round(correctChars / minutes));
  const accuracy =
    totalTyped === 0
      ? 100
      : Math.max(0, Math.min(100, Math.round((correctChars / totalTyped) * 100)));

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
