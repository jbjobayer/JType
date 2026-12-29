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
    // seed triggers a fresh random word stream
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
    <div className="min-h-[calc(100dvh-13rem)] flex flex-col justify-center">
      {/* Compact single-row Monkeytype-style control strip */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-10 pb-4 border-b border-[#1E2228]">
        {/* Language switch */}
        <div className="flex items-center gap-1 bg-[#181B1F] p-1 rounded-lg border border-[#242930]">
          <button
            type="button"
            onClick={() => setLanguage('en')}
            className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
              language === 'en'
                ? 'bg-[#262B33] text-[#E5A93C]'
                : 'text-[#8B929E] hover:text-[#E8EAED]'
            }`}
          >
            English
          </button>
          <button
            type="button"
            onClick={() => setLanguage('bn')}
            className={`px-3 py-1.5 rounded-md text-xs font-medium font-bengali transition-colors cursor-pointer whitespace-nowrap ${
              language === 'bn'
                ? 'bg-[#262B33] text-[#E5A93C]'
                : 'text-[#8B929E] hover:text-[#E8EAED]'
            }`}
          >
            বাংলা
          </button>
        </div>

        {/* Mode & values */}
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-1 bg-[#181B1F] p-1 rounded-lg border border-[#242930]">
            <button
              type="button"
              onClick={() => setMode('time')}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                mode === 'time'
                  ? 'bg-[#262B33] text-[#E8EAED]'
                  : 'text-[#8B929E] hover:text-[#E8EAED]'
              }`}
            >
              Time
            </button>
            <button
              type="button"
              onClick={() => setMode('words')}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                mode === 'words'
                  ? 'bg-[#262B33] text-[#E8EAED]'
                  : 'text-[#8B929E] hover:text-[#E8EAED]'
              }`}
            >
              Words
            </button>
          </div>

          <div className="flex items-center gap-1 text-xs tabular-nums">
            {mode === 'time'
              ? TIME_OPTIONS.map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setTimeSec(opt)}
                    className={`px-2.5 py-1.5 rounded-md font-medium transition-colors cursor-pointer whitespace-nowrap ${
                      timeSec === opt
                        ? 'text-[#E5A93C] bg-[#E5A93C]/10'
                        : 'text-[#8B929E] hover:text-[#E8EAED]'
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
                    className={`px-2.5 py-1.5 rounded-md font-medium transition-colors cursor-pointer whitespace-nowrap ${
                      wordCount === opt
                        ? 'text-[#E5A93C] bg-[#E5A93C]/10'
                        : 'text-[#8B929E] hover:text-[#E8EAED]'
                    }`}
                  >
                    {opt}
                  </button>
                ))}
          </div>
        </div>
      </div>

      {/* Main visual focus: clean open typing area */}
      <h1 className="sr-only">Jtype — Free Bengali and English Typing Practice</h1>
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
