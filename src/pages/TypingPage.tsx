import { useCallback, useMemo, useState } from 'react';
import type { Language, TestMode, TypingSessionRecord } from '../types';
import { generateWordStream } from '../data/wordBanks';
import { TypingEngine } from '../components/TypingEngine';
import type { LiveMetrics } from '../utils/typingMetrics';

const TIME_OPTIONS = [15, 30, 60, 120] as const;
const WORD_OPTIONS = [10, 25, 50, 100] as const;

interface TypingPageProps {
  onRecordSession: (record: TypingSessionRecord) => void;
}

export function TypingPage({ onRecordSession }: TypingPageProps) {
  const [language, setLanguage] = useState<Language>('en');
  const [mode, setMode] = useState<TestMode>('time');
  const [timeSec, setTimeSec] = useState<number>(30);
  const [wordCount, setWordCount] = useState<number>(25);
  const [seed, setSeed] = useState<number>(0);

  const targetText = useMemo(() => {
    const count = mode === 'words' ? wordCount : Math.max(45, Math.ceil(timeSec * 2.2));
    return generateWordStream(language, count);
  }, [language, mode, timeSec, wordCount, seed]);

  const regenerate = useCallback(() => {
    setSeed((s) => s + 1);
  }, []);

  const handleComplete = useCallback(
    (payload: { typed: string; elapsedSec: number; metrics: LiveMetrics }) => {
      onRecordSession({
        id: `sess-${Date.now()}`,
        timestamp: new Date().toISOString(),
        source: 'typing',
        language,
        modeLabel: mode === 'time' ? `${timeSec}s` : `${wordCount} words`,
        wpm: payload.metrics.netWpm,
        grossWpm: payload.metrics.grossWpm,
        cpm: payload.metrics.cpm,
        accuracy: payload.metrics.accuracy,
        correctChars: payload.metrics.correctChars,
        incorrectChars: payload.metrics.incorrectChars,
        durationSec: Math.round(payload.elapsedSec),
      });
    },
    [language, mode, timeSec, wordCount, onRecordSession]
  );

  return (
    <div className="max-w-4xl mx-auto pt-2 sm:pt-6 md:pt-10 pb-4">
      <h1 className="sr-only">Jtype — Free Bengali and English Typing Practice</h1>

      {/* Compact, balanced control bar: language · mode · values */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-4 mb-8 sm:mb-10 pb-4 border-b border-[#1B5342]">
        {/* Row 1 on mobile: Language selector + Mode selector side-by-side */}
        <div className="flex items-center justify-between sm:justify-start gap-2.5">
          <div className="inline-flex items-center bg-[#134637] p-1 rounded-lg border border-[#225F4D]">
            <button
              type="button"
              onClick={() => setLanguage('en')}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap min-h-[32px] ${
                language === 'en'
                  ? 'bg-[#1F5C4A] text-[#F0F2F5]'
                  : 'text-[#A8C2B9] hover:text-[#F0F2F5]'
              }`}
            >
              English
            </button>
            <button
              type="button"
              onClick={() => setLanguage('bn')}
              className={`px-3 py-1.5 rounded-md text-xs font-medium font-bengali transition-colors cursor-pointer whitespace-nowrap min-h-[32px] ${
                language === 'bn'
                  ? 'bg-[#1F5C4A] text-[#F0F2F5]'
                  : 'text-[#A8C2B9] hover:text-[#F0F2F5]'
              }`}
            >
              বাংলা
            </button>
          </div>

          <div className="inline-flex items-center bg-[#134637] p-1 rounded-lg border border-[#225F4D]">
            <button
              type="button"
              onClick={() => setMode('time')}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap min-h-[32px] ${
                mode === 'time'
                  ? 'bg-[#1F5C4A] text-[#F0F2F5]'
                  : 'text-[#A8C2B9] hover:text-[#F0F2F5]'
              }`}
            >
              Time
            </button>
            <button
              type="button"
              onClick={() => setMode('words')}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap min-h-[32px] ${
                mode === 'words'
                  ? 'bg-[#1F5C4A] text-[#F0F2F5]'
                  : 'text-[#A8C2B9] hover:text-[#F0F2F5]'
              }`}
            >
              Words
            </button>
          </div>
        </div>

        {/* Row 2 on mobile: Time/Word duration options */}
        <div
          className="flex items-center justify-between sm:justify-end gap-1 text-xs tabular-nums"
          role="group"
          aria-label={mode === 'time' ? 'Test duration options' : 'Word count options'}
        >
          {mode === 'time'
            ? TIME_OPTIONS.map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setTimeSec(opt)}
                  className={`flex-1 sm:flex-none px-3 py-1.5 rounded-md font-medium transition-colors cursor-pointer whitespace-nowrap min-h-[34px] ${
                    timeSec === opt
                      ? 'text-[#5B9BF0] bg-[#5B9BF0]/10'
                      : 'text-[#A8C2B9] hover:text-[#F0F2F5]'
                  }`}
                >
                  {opt}s
                </button>
              ))
            : WORD_OPTIONS.map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setWordCount(opt)}
                  className={`flex-1 sm:flex-none px-3 py-1.5 rounded-md font-medium transition-colors cursor-pointer whitespace-nowrap min-h-[34px] ${
                    wordCount === opt
                      ? 'text-[#5B9BF0] bg-[#5B9BF0]/10'
                      : 'text-[#A8C2B9] hover:text-[#F0F2F5]'
                  }`}
                >
                  {opt}
                </button>
              ))}
        </div>
      </div>

      {/* Central direct-typing stage */}
      <TypingEngine
        targetText={targetText}
        language={language}
        timeLimitSec={mode === 'time' ? timeSec : null}
        onComplete={handleComplete}
        onNextPrompt={regenerate}
        showExtendedStats
      />
    </div>
  );
}
