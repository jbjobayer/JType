import { useEffect, useMemo, useRef, useState } from 'react';
import { RotateCcw, ArrowRight } from 'lucide-react';
import type { Language } from '../types';
import { useTypingSession } from '../hooks/useTypingSession';
import { formatDuration, type LiveMetrics } from '../utils/typingMetrics';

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
  const activeCharRef = useRef<HTMLSpanElement>(null);
  const textViewportRef = useRef<HTMLDivElement>(null);
  const [focused, setFocused] = useState(autoFocus);

  const session = useTypingSession({
    targetText,
    timeLimitSec,
    errorPenaltyChars,
    onFinish: onComplete,
  });

  const targetChars = useMemo(() => Array.from(targetText), [targetText]);
  const typedChars = useMemo(() => Array.from(session.typed), [session.typed]);
  const currentIndex = typedChars.length;

  useEffect(() => {
    const nextChar = targetChars[currentIndex] ?? '';
    onActiveCharChange?.(nextChar);
  }, [currentIndex, targetChars, onActiveCharChange]);

  useEffect(() => {
    if (autoFocus && session.status !== 'finished') {
      inputRef.current?.focus({ preventScroll: true });
    }
  }, [targetText, autoFocus, session.status]);

  // Keep active character smoothly scrolled inside viewport window
  useEffect(() => {
    const el = activeCharRef.current;
    const container = textViewportRef.current;
    if (!el || !container) return;
    const elTop = el.offsetTop;
    const targetScroll = Math.max(0, elTop - container.clientHeight * 0.38);
    if (typeof container.scrollTo === 'function') {
      container.scrollTo({ top: targetScroll, behavior: 'smooth' });
    } else {
      container.scrollTop = targetScroll;
    }
  }, [currentIndex]);

  // Allow Tab + Enter or Escape for instant restart
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        session.reset();
        inputRef.current?.focus({ preventScroll: true });
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [session.reset]);

  const handleContainerClick = () => {
    inputRef.current?.focus({ preventScroll: true });
  };

  // Word-grouped rendering so lines wrap only at spaces
  const words = useMemo(() => {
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
  }, [targetChars]);

  const progressPct =
    targetChars.length > 0 ? Math.min(100, (currentIndex / targetChars.length) * 100) : 0;

  if (session.status === 'finished' && !hideResultPanel) {
    return (
      <div className="w-full py-6 sm:py-10">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-8 pb-8 border-b border-[#242930]">
          <div>
            <p className="text-xs text-[#8B929E] mb-1">WPM (Net)</p>
            <p className="text-5xl font-semibold text-[#E5A93C] tabular-nums tracking-tight">
              {session.metrics.netWpm}
            </p>
          </div>
          <div>
            <p className="text-xs text-[#8B929E] mb-1">Accuracy</p>
            <p className="text-5xl font-semibold text-[#E8EAED] tabular-nums tracking-tight">
              {session.metrics.accuracy}%
            </p>
          </div>
          <div>
            <p className="text-xs text-[#8B929E] mb-1">CPM</p>
            <p className="text-3xl font-medium text-[#E8EAED] tabular-nums pt-2">
              {session.metrics.cpm}
            </p>
          </div>
          <div>
            <p className="text-xs text-[#8B929E] mb-1">Time</p>
            <p className="text-3xl font-medium text-[#E8EAED] tabular-nums pt-2">
              {formatDuration(session.elapsedSec)}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-x-8 gap-y-3 py-5 text-sm text-[#8B929E]">
          <span>
            Correct characters{' '}
            <strong className="text-[#5BBD8C] font-medium tabular-nums ml-1">
              {session.metrics.correctChars}
            </strong>
          </span>
          <span>
            Errors{' '}
            <strong className="text-[#E05A5A] font-medium tabular-nums ml-1">
              {session.metrics.incorrectChars}
            </strong>
          </span>
          <span>
            Gross WPM{' '}
            <strong className="text-[#E8EAED] font-medium tabular-nums ml-1">
              {session.metrics.grossWpm}
            </strong>
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-4">
          <button
            type="button"
            onClick={() => {
              session.reset();
              window.setTimeout(() => inputRef.current?.focus({ preventScroll: true }), 20);
            }}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#E5A93C] text-[#111315] text-sm font-semibold hover:bg-[#F0B850] transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-4 h-4" />
            Repeat
          </button>
          {onNextPrompt && (
            <button
              type="button"
              onClick={onNextPrompt}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#1D2127] text-[#E8EAED] border border-[#2C323B] text-sm font-medium hover:bg-[#252A32] transition-colors cursor-pointer whitespace-nowrap shrink-0"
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
      {/* Minimal live telemetry strip */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-5">
        <div className="flex flex-wrap items-center gap-x-7 gap-y-2 text-sm tabular-nums">
          {session.remainingSec !== null ? (
            <span className="text-xl font-semibold text-[#E5A93C] min-w-[3.25rem]">
              {session.remainingSec}s
            </span>
          ) : (
            <span className="text-xl font-semibold text-[#E5A93C] min-w-[3.25rem]">
              {formatDuration(session.elapsedSec)}
            </span>
          )}
          <span className="text-[#8B929E]">
            WPM <strong className="text-[#E8EAED] font-medium ml-1">{session.status === 'idle' ? 0 : session.metrics.netWpm}</strong>
          </span>
          {showExtendedStats && (
            <>
              <span className="text-[#8B929E]">
                CPM <strong className="text-[#E8EAED] font-medium ml-1">{session.status === 'idle' ? 0 : session.metrics.cpm}</strong>
              </span>
              <span className="text-[#8B929E]">
                Accuracy <strong className="text-[#E8EAED] font-medium ml-1">{session.metrics.accuracy}%</strong>
              </span>
              <span className="text-[#8B929E] hidden sm:inline">
                Correct <strong className="text-[#5BBD8C] font-medium ml-1">{session.metrics.correctChars}</strong>
              </span>
              <span className="text-[#8B929E]">
                Errors <strong className={session.metrics.incorrectChars > 0 ? 'text-[#E05A5A] font-medium ml-1' : 'text-[#E8EAED] font-medium ml-1'}>{session.metrics.incorrectChars}</strong>
              </span>
            </>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {finishButtonLabel && session.status === 'running' && (
            <button
              type="button"
              onClick={session.finishNow}
              className="px-3.5 py-1.5 rounded-md bg-[#E5A93C] text-[#111315] text-xs font-semibold hover:bg-[#F0B850] transition-colors cursor-pointer whitespace-nowrap"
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
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium text-[#8B929E] hover:text-[#E8EAED] hover:bg-[#1C2026] transition-colors cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Restart
          </button>
        </div>
      </div>

      {/* Subtle hairline progress track */}
      <div className="w-full h-[2px] bg-[#1E2228] mb-7 overflow-hidden rounded-full">
        <div
          className="h-full bg-[#E5A93C] transition-transform duration-150 origin-left"
          style={{
            transform: `scaleX(${
              timeLimitSec !== null && session.status === 'running'
                ? Math.min(1, session.elapsedSec / timeLimitSec)
                : progressPct / 100
            })`,
          }}
        />
      </div>

      {/* Direct-typing open stage (no visible input box) */}
      <div
        role="textbox"
        aria-label={language === 'bn' ? 'বাংলা টাইপিং অনুশীলন ক্ষেত্র' : 'English typing area'}
        tabIndex={0}
        onClick={handleContainerClick}
        className={`relative cursor-text select-none rounded-xl transition-opacity duration-200 ${
          compact ? 'py-3 min-h-[120px]' : 'py-6 min-h-[190px] sm:min-h-[220px]'
        }`}
      >
        <textarea
          ref={inputRef}
          value={session.typed}
          onChange={(e) => {
            if (!session.isComposing) {
              session.handleInput(e.target.value, false);
            } else {
              session.handleInput(e.target.value, true);
            }
          }}
          onCompositionStart={() => session.setIsComposing(true)}
          onCompositionEnd={(e) => {
            session.setIsComposing(false);
            session.handleInput(e.currentTarget.value, false);
          }}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          spellCheck={false}
          autoCapitalize="off"
          autoCorrect="off"
          autoComplete="off"
          className="absolute inset-0 w-full h-full opacity-0 resize-none cursor-text"
          aria-label="Hidden keyboard input for direct typing"
        />

        <div
          ref={textViewportRef}
          className={`${
            language === 'bn'
              ? 'font-bengali text-[1.75rem] sm:text-[2.15rem] leading-[1.9] tracking-normal'
              : 'font-mono text-[1.5rem] sm:text-[1.9rem] leading-[1.75] tracking-[0.01em]'
          } ${compact ? 'max-h-[160px]' : 'max-h-[235px]'} overflow-hidden transition-all duration-150 ${
            !focused && session.status !== 'finished' ? 'opacity-65' : 'opacity-100'
          }`}
        >
          {words.map((word, wIdx) => {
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
                  ref={isCurrent ? activeCharRef : undefined}
                  className={`relative inline-block whitespace-pre ${
                    isWrong ? 'bg-[#E05A5A]/25 border-b-2 border-[#E05A5A]' : ''
                  } ${isCorrect ? 'text-[#E8EAED]' : ''}`}
                >
                  {isCurrent && focused && (
                    <span
                      aria-hidden="true"
                      className="caret-blink absolute left-0 top-[14%] bottom-[14%] w-[2.5px] rounded-full bg-[#E5A93C]"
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

                  let colorClass = 'text-[#666E7A]';
                  if (isCorrect) colorClass = 'text-[#F1F3F5]';
                  if (isWrong) colorClass = 'text-[#E05A5A] underline decoration-[#E05A5A]/80 decoration-2 underline-offset-4';

                  return (
                    <span
                      key={idx}
                      ref={isCurrent ? activeCharRef : undefined}
                      className={`relative inline-block transition-colors duration-75 ${colorClass}`}
                    >
                      {isCurrent && focused && (
                        <span
                          aria-hidden="true"
                          className="caret-blink absolute -left-[1.5px] top-[14%] bottom-[14%] w-[2.5px] rounded-full bg-[#E5A93C]"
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

        {!focused && (
          <div className="absolute inset-0 flex items-center justify-center rounded-xl bg-[#111315]/55 backdrop-blur-[2px] pointer-events-none">
            <span className="text-sm font-medium text-[#E8EAED] px-4 py-2 rounded-lg bg-[#181B1F]/95 border border-[#2C323B]">
              Click anywhere here to continue typing
            </span>
          </div>
        )}
      </div>

      {/* Subtle bottom cue */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-4 text-xs text-[#6B7280]">
        <span>
          {language === 'bn'
            ? 'সরাসরি কিবোর্ডে টাইপ করুন (Unicode বা Bijoy ইনপুট চালু রাখুন)'
            : 'Type directly — no separate input box needed'}
        </span>
        <span>
          Press <kbd className="font-mono px-1.5 py-0.5 rounded bg-[#1B1F25] text-[#9AA2AF] border border-[#2A3038]">Esc</kbd> to restart
        </span>
      </div>
    </div>
  );
}
