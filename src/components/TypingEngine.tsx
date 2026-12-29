import { useEffect, useMemo, useRef, useState } from 'react';
import { RotateCcw, ArrowRight } from 'lucide-react';
import type { Language } from '../types';
import { useTypingSession } from '../hooks/useTypingSession';
import {
  formatDuration,
  normalizeUnicode,
  type LiveMetrics,
} from '../utils/typingMetrics';

interface TypingEngineProps {
  targetText: string;
  language: Language;
  timeLimitSec: number | null;
  errorPenaltyChars?: number;
  showExtendedStats?: boolean;
  onNextPrompt?: () => void;
  onComplete?: (payload: {
    typed: string;
    elapsedSec: number;
    metrics: LiveMetrics;
    perKeyStats: Record<string, { attempts: number; errors: number; totalTimeMs: number }>;
  }) => void;
  onActiveCharChange?: (char: string) => void;
  compact?: boolean;
  hideResultPanel?: boolean;
  autoFocus?: boolean;
  finishButtonLabel?: string;
}

export function TypingEngine({
  targetText,
  language,
  timeLimitSec,
  errorPenaltyChars = 5,
  showExtendedStats = true,
  onNextPrompt,
  onComplete,
  onActiveCharChange,
  compact = false,
  hideResultPanel = false,
  autoFocus = true,
  finishButtonLabel,
}: TypingEngineProps) {
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const activeAnchorRef = useRef<HTMLSpanElement>(null);
  const textViewportRef = useRef<HTMLDivElement>(null);
  const [focused, setFocused] = useState(autoFocus);

  const session = useTypingSession({
    targetText,
    timeLimitSec,
    errorPenaltyChars,
    onFinish: onComplete,
  });

  const normalizedTarget = session.normalizedTarget;
  const normalizedTyped = useMemo(() => normalizeUnicode(session.typed), [session.typed]);

  const targetChars = useMemo(() => Array.from(normalizedTarget), [normalizedTarget]);
  const typedChars = useMemo(() => Array.from(normalizedTyped), [normalizedTyped]);
  const currentIndex = typedChars.length;

  // Bengali word-level structures — NEVER split Bengali code points across separate spans!
  const targetWordsList = useMemo(
    () => (normalizedTarget.length > 0 ? normalizedTarget.split(' ') : []),
    [normalizedTarget]
  );
  const typedWordsRaw = useMemo(
    () => (session.typed.length > 0 ? session.typed.split(' ') : ['']),
    [session.typed]
  );
  const activeWordIndex = Math.max(0, typedWordsRaw.length - 1);
  const activeTypedWordRaw = typedWordsRaw[activeWordIndex] ?? '';
  const activeTypedWordNorm = useMemo(
    () => normalizeUnicode(activeTypedWordRaw),
    [activeTypedWordRaw]
  );

  useEffect(() => {
    const nextChar = targetChars[currentIndex] ?? '';
    onActiveCharChange?.(nextChar);
  }, [currentIndex, targetChars, onActiveCharChange]);

  useEffect(() => {
    if (autoFocus && session.status !== 'finished') {
      inputRef.current?.focus({ preventScroll: true });
    }
  }, [normalizedTarget, autoFocus, session.status]);

  // Keep active word/character scrolled smoothly into view
  useEffect(() => {
    const el = activeAnchorRef.current;
    const container = textViewportRef.current;
    if (!el || !container) return;
    const elTop = el.offsetTop;
    const targetScroll = Math.max(0, elTop - container.clientHeight * 0.36);
    if (typeof container.scrollTo === 'function') {
      container.scrollTo({ top: targetScroll, behavior: 'smooth' });
    } else {
      container.scrollTop = targetScroll;
    }
  }, [currentIndex, activeWordIndex]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      // Never intercept keys while an IME composition is active (Avro/Bijoy/etc.)
      if (e.isComposing || session.isComposing) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        session.reset();
        inputRef.current?.focus({ preventScroll: true });
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [session.reset, session.isComposing]);

  const handleContainerClick = () => {
    inputRef.current?.focus({ preventScroll: true });
  };

  // Word-grouped char objects strictly for English Latin script
  const englishWords = useMemo(() => {
    if (language === 'bn') return [];
    const groups: { chars: { ch: string; idx: number }[] }[] = [];
    let current: { ch: string; idx: number }[] = [];
    for (let i = 0; i < targetChars.length; i++) {
      const ch = targetChars[i];
      if (ch === ' ') {
        if (current.length > 0) {
          groups.push({ chars: current });
          current = [];
        }
        groups.push({ chars: [{ ch: ' ', idx: i }] });
      } else {
        current.push({ ch, idx: i });
      }
    }
    if (current.length > 0) groups.push({ chars: current });
    return groups;
  }, [language, targetChars]);

  const progressPct =
    targetChars.length > 0 ? Math.min(100, (currentIndex / targetChars.length) * 100) : 0;

  if (session.status === 'finished' && !hideResultPanel) {
    return (
      <div className="w-full py-4 sm:py-6">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 sm:gap-8 pb-7 border-b border-[#205B49]">
          <div>
            <p className="text-xs text-[#A8C2B9] mb-1">WPM (Net)</p>
            <p className="text-4xl sm:text-5xl font-semibold text-[#5B9BF0] tabular-nums tracking-tight">
              {session.metrics.netWpm}
            </p>
          </div>
          <div>
            <p className="text-xs text-[#A8C2B9] mb-1">Accuracy</p>
            <p className="text-4xl sm:text-5xl font-semibold text-[#F0F2F5] tabular-nums tracking-tight">
              {session.metrics.accuracy}%
            </p>
          </div>
          <div>
            <p className="text-xs text-[#A8C2B9] mb-1">CPM</p>
            <p className="text-3xl font-medium text-[#F0F2F5] tabular-nums pt-1.5">
              {session.metrics.cpm}
            </p>
          </div>
          <div>
            <p className="text-xs text-[#A8C2B9] mb-1">Time</p>
            <p className="text-3xl font-medium text-[#F0F2F5] tabular-nums pt-1.5">
              {formatDuration(session.elapsedSec)}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-x-7 gap-y-2.5 py-5 text-sm text-[#A8C2B9]">
          <span>
            Correct characters{' '}
            <strong className="text-[#F0F2F5] font-medium tabular-nums ml-1">
              {session.metrics.correctChars}
            </strong>
          </span>
          <span>
            Errors{' '}
            <strong className="text-[#F08080] font-medium tabular-nums ml-1">
              {session.metrics.incorrectChars}
            </strong>
          </span>
          <span>
            Gross WPM{' '}
            <strong className="text-[#F0F2F5] font-medium tabular-nums ml-1">
              {session.metrics.grossWpm}
            </strong>
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <button
            type="button"
            onClick={() => {
              session.reset();
              window.setTimeout(() => inputRef.current?.focus({ preventScroll: true }), 20);
            }}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#5B9BF0] text-[#0D1117] text-sm font-semibold hover:bg-[#72ABF5] transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-4 h-4" />
            Repeat
          </button>
          {onNextPrompt && (
            <button
              type="button"
              onClick={onNextPrompt}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#185040] text-[#F0F2F5] border border-[#296A56] text-sm font-medium hover:bg-[#1F5C4A] transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              Next text
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="w-full">
      {/* Timer & Live Stats row */}
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3 pb-4">
        <div className="flex flex-wrap items-baseline gap-x-6 sm:gap-x-8 gap-y-1.5 tabular-nums">
          <span className="text-2xl sm:text-3xl font-semibold text-[#5B9BF0] min-w-[3.5rem] leading-none">
            {session.remainingSec !== null
              ? `${session.remainingSec}s`
              : formatDuration(session.elapsedSec)}
          </span>

          <div className="flex flex-wrap items-center gap-x-5 sm:gap-x-6 gap-y-1 text-xs sm:text-sm text-[#A8C2B9]">
            <span>
              WPM{' '}
              <strong className="text-[#F0F2F5] font-medium ml-1">
                {session.status === 'idle' ? 0 : session.metrics.netWpm}
              </strong>
            </span>
            {showExtendedStats && (
              <>
                <span>
                  CPM{' '}
                  <strong className="text-[#F0F2F5] font-medium ml-1">
                    {session.status === 'idle' ? 0 : session.metrics.cpm}
                  </strong>
                </span>
                <span>
                  Accuracy{' '}
                  <strong className="text-[#F0F2F5] font-medium ml-1">
                    {session.metrics.accuracy}%
                  </strong>
                </span>
                <span className="hidden sm:inline">
                  Correct{' '}
                  <strong className="text-[#F0F2F5] font-medium ml-1">
                    {session.metrics.correctChars}
                  </strong>
                </span>
                <span>
                  Errors{' '}
                  <strong
                    className={
                      session.metrics.incorrectChars > 0
                        ? 'text-[#F08080] font-medium ml-1'
                        : 'text-[#F0F2F5] font-medium ml-1'
                    }
                  >
                    {session.metrics.incorrectChars}
                  </strong>
                </span>
              </>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {finishButtonLabel && session.status === 'running' && (
            <button
              type="button"
              onClick={session.finishNow}
              className="px-3.5 py-1.5 rounded-md bg-[#5B9BF0] text-[#0D1117] text-xs font-semibold hover:bg-[#72ABF5] transition-colors cursor-pointer whitespace-nowrap"
            >
              {finishButtonLabel}
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              session.reset();
              inputRef.current?.focus({ preventScroll: true });
            }}
            aria-label="Restart typing session"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium text-[#A8C2B9] hover:text-[#F0F2F5] hover:bg-[#164E3D] transition-colors cursor-pointer whitespace-nowrap min-h-[34px]"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Restart
          </button>
        </div>
      </div>

      {/* Minimal hairline progress indicator */}
      <div className="w-full h-[2px] bg-[#195241] mb-6 sm:mb-8 overflow-hidden rounded-full">
        <div
          className="h-full bg-[#5B9BF0] transition-transform duration-150 origin-left"
          style={{
            transform: `scaleX(${
              timeLimitSec !== null && session.status === 'running'
                ? Math.min(1, session.elapsedSec / timeLimitSec)
                : progressPct / 100
            })`,
          }}
        />
      </div>

      {/* Direct-typing central stage — zero separate visible input box */}
      <div
        role="textbox"
        aria-label={language === 'bn' ? 'বাংলা টাইপিং অনুশীলন ক্ষেত্র' : 'English typing area'}
        tabIndex={0}
        onClick={handleContainerClick}
        className={`relative cursor-text select-none rounded-lg ${
          compact ? 'py-2 min-h-[120px]' : 'py-2 sm:py-4 min-h-[180px] sm:min-h-[210px]'
        }`}
      >
        <textarea
          ref={inputRef}
          value={session.typed}
          onChange={(e) => {
            const nativeEv = e.nativeEvent as InputEvent | undefined;
            const composing = Boolean(nativeEv?.isComposing);
            session.handleInput(e.target.value, composing);
          }}
          onCompositionStart={() => session.handleCompositionStart()}
          onCompositionUpdate={(e) => session.handleCompositionUpdate(e.data)}
          onCompositionEnd={(e) => session.handleCompositionEnd(e.currentTarget.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          lang={language === 'bn' ? 'bn' : 'en'}
          inputMode="text"
          spellCheck={false}
          autoCapitalize="off"
          autoCorrect="off"
          autoComplete="off"
          className="absolute inset-0 w-full h-full opacity-0 resize-none cursor-text"
          aria-label="Hidden keyboard input for direct typing"
        />

        {language === 'bn' ? (
          /* Bengali Unicode renderer: keeps every word as ONE unbroken shaped text node so
             কার, যুক্তবর্ণ, রেফ, হসন্ত, and ফলা shape cleanly via HarfBuzz/OpenType */
          <div
            ref={textViewportRef}
            lang="bn"
            className={`font-bengali text-[1.75rem] sm:text-[2.25rem] md:text-[2.5rem] leading-[1.9] tracking-normal ${
              compact ? 'max-h-[180px]' : 'max-h-[260px] sm:max-h-[300px]'
            } overflow-hidden transition-opacity duration-150 ${
              !focused && session.status !== 'finished' ? 'opacity-55' : 'opacity-100'
            }`}
          >
            {targetWordsList.map((targetWord, wIdx) => {
              const isPast = wIdx < activeWordIndex;
              const isActive = wIdx === activeWordIndex;
              const typedWordNorm =
                typedWordsRaw[wIdx] !== undefined ? normalizeUnicode(typedWordsRaw[wIdx]) : '';

              const isExact = isPast && typedWordNorm === targetWord;
              const isWrongPast = isPast && typedWordNorm !== targetWord;
              const isActiveMismatch =
                isActive &&
                activeTypedWordNorm.length > 0 &&
                !targetWord.startsWith(activeTypedWordNorm);

              let wordClass = 'text-[#84A69A]';
              if (isExact) {
                wordClass = 'text-[#F0F2F5]';
              } else if (isWrongPast) {
                wordClass = 'text-[#F08080] underline decoration-[#F08080]/85 decoration-2 underline-offset-4';
              } else if (isActive) {
                wordClass = isActiveMismatch
                  ? 'text-[#F08080] bg-[#F08080]/12 border-b-2 border-[#F08080]'
                  : 'text-[#F0F2F5] bg-[#5B9BF0]/12 border-b-2 border-[#5B9BF0]';
              }

              return (
                <span key={`bn-w-${wIdx}`}>
                  <span
                    ref={isActive ? activeAnchorRef : undefined}
                    className={`rounded-sm px-1 py-0.5 transition-colors duration-100 ${wordClass}`}
                  >
                    {targetWord}
                  </span>{' '}
                </span>
              );
            })}
          </div>
        ) : (
          /* English character-by-character renderer */
          <div
            ref={textViewportRef}
            lang="en"
            className={`font-mono text-[1.55rem] sm:text-[2.05rem] md:text-[2.25rem] leading-[1.72] tracking-[0.005em] ${
              compact ? 'max-h-[168px]' : 'max-h-[250px] sm:max-h-[280px]'
            } overflow-hidden transition-opacity duration-150 ${
              !focused && session.status !== 'finished' ? 'opacity-55' : 'opacity-100'
            }`}
          >
            {englishWords.map((word, wIdx) => {
              const isSpace = word.chars.length === 1 && word.chars[0].ch === ' ';
              if (isSpace) {
                const { idx } = word.chars[0];
                const isCurrent = idx === currentIndex;
                const isTyped = idx < currentIndex;
                const isCorrect = isTyped && typedChars[idx] === ' ';
                const isWrong = isTyped && typedChars[idx] !== ' ';
                return (
                  <span
                    key={`sp-${idx}`}
                    ref={isCurrent ? activeAnchorRef : undefined}
                    className={`relative inline-block whitespace-pre ${
                      isWrong ? 'bg-[#F08080]/20 border-b-2 border-[#F08080]' : ''
                    } ${isCorrect ? 'text-[#F0F2F5]' : ''}`}
                  >
                    {isCurrent && focused && (
                      <span
                        aria-hidden="true"
                        className="caret-blink absolute left-0 top-[15%] bottom-[15%] w-[2.5px] rounded-full bg-[#5B9BF0]"
                      />
                    )}
                    {' '}
                  </span>
                );
              }

              return (
                <span key={`w-${wIdx}`} className="inline-block whitespace-nowrap">
                  {word.chars.map(({ ch, idx }) => {
                    const isCurrent = idx === currentIndex;
                    const isTyped = idx < currentIndex;
                    const isCorrect = isTyped && typedChars[idx] === ch;
                    const isWrong = isTyped && typedChars[idx] !== ch;

                    let colorClass = 'text-[#7D9E92]';
                    if (isCorrect) colorClass = 'text-[#F0F2F5]';
                    if (isWrong) {
                      colorClass =
                        'text-[#F08080] underline decoration-[#F08080]/85 decoration-2 underline-offset-4';
                    }

                    return (
                      <span
                        key={idx}
                        ref={isCurrent ? activeAnchorRef : undefined}
                        className={`relative inline-block transition-colors duration-75 ${colorClass}`}
                      >
                        {isCurrent && focused && (
                          <span
                            aria-hidden="true"
                            className="caret-blink absolute -left-[1.5px] top-[15%] bottom-[15%] w-[2.5px] rounded-full bg-[#5B9BF0]"
                          />
                        )}
                        {ch}
                      </span>
                    );
                  })}
                </span>
              );
            })}
          </div>
        )}

        {!focused && (
          <div className="absolute inset-0 flex items-center justify-center rounded-lg bg-[#0E3B2E]/50 pointer-events-none">
            <span className="text-sm font-medium text-[#F0F2F5] px-4 py-2 rounded-md bg-[#134637] border border-[#296A56]">
              Tap or click here to focus
            </span>
          </div>
        )}
      </div>

      {/* Live shaped Bengali word feedback line (only shown while typing Bengali — NOT an input box) */}
      {language === 'bn' && session.status === 'running' && (
        <div
          aria-live="polite"
          className="mt-2 pt-3 border-t border-[#144939] flex items-center justify-between gap-4 min-h-[2.75rem]"
        >
          <span
            lang="bn"
            className={`font-bengali text-xl sm:text-2xl tracking-normal ${
              activeTypedWordNorm.length > 0 &&
              targetWordsList[activeWordIndex] &&
              !targetWordsList[activeWordIndex].startsWith(activeTypedWordNorm)
                ? 'text-[#F08080]'
                : 'text-[#F0F2F5]'
            }`}
          >
            {activeTypedWordRaw || session.compositionText || '\u00A0'}
            {focused && (
              <span
                aria-hidden="true"
                className="caret-blink inline-block align-middle ml-0.5 w-[2px] h-[1.1em] bg-[#5B9BF0]"
              />
            )}
          </span>
          <span className="text-xs text-[#8AA99D] whitespace-nowrap shrink-0">
            {session.isComposing ? 'Composing…' : 'Live'}
          </span>
        </div>
      )}

      {/* Subtle bottom cue */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-5 mt-2 border-t border-[#185040] text-xs text-[#8AA99D]">
        <span>
          {language === 'bn'
            ? 'সরাসরি কিবোর্ডে টাইপ করুন (Unicode, Bijoy Unicode বা Avro Phonetic)'
            : 'Type directly using your keyboard'}
        </span>
        <span className="hidden sm:inline">
          Press{' '}
          <kbd className="font-mono px-1.5 py-0.5 rounded bg-[#144939] text-[#9AA2AE] border border-[#246350]">
            Esc
          </kbd>{' '}
          to restart
        </span>
      </div>
    </div>
  );
}
