import { useCallback, useMemo, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import type { Language, SmartLearnState, TypingSessionRecord } from '../types';
import {
  SMART_LEARN_CHARS_BN,
  SMART_LEARN_CHARS_EN,
  generateAdaptiveDrill,
} from '../data/wordBanks';
import { storageService, defaultSmartLearn } from '../services/storageService';
import { TypingEngine } from '../components/TypingEngine';
import { VirtualKeyboard } from '../components/VirtualKeyboard';
import type { LiveMetrics } from '../utils/typingMetrics';

interface SmartLearnViewProps {
  language: Language;
  onLanguageChange: (lang: Language) => void;
  onRecordSession: (record: TypingSessionRecord) => void;
}

export function SmartLearnView({
  language,
  onLanguageChange,
  onRecordSession,
}: SmartLearnViewProps) {
  const [stateMap, setStateMap] = useState<Record<Language, SmartLearnState>>(() => ({
    en: storageService.getSmartLearn('en'),
    bn: storageService.getSmartLearn('bn'),
  }));
  const [roundSeed, setRoundSeed] = useState(0);
  const [activeChar, setActiveChar] = useState('');

  const current = stateMap[language];
  const fullPool = language === 'en' ? SMART_LEARN_CHARS_EN : SMART_LEARN_CHARS_BN;
  const activeChars = useMemo(
    () => fullPool.slice(0, Math.min(current.unlockedCount, fullPool.length)),
    [fullPool, current.unlockedCount]
  );

  // Identify weak keys from historical error rate and slow latency
  const weakChars = useMemo(() => {
    const scored = activeChars
      .map((ch) => {
        const st = current.keyStats[ch.toLowerCase()];
        if (!st || st.attempts === 0) return { ch, score: 0.45 };
        const errRate = st.errors / st.attempts;
        const avgMs = st.totalTimeMs / st.attempts;
        const latencyPenalty = Math.min(0.4, Math.max(0, (avgMs - 260) / 1000));
        return { ch, score: errRate + latencyPenalty };
      })
      .sort((a, b) => b.score - a.score);
    return scored.slice(0, 4).map((s) => s.ch);
  }, [activeChars, current.keyStats]);

  const drillText = useMemo(() => {
    return generateAdaptiveDrill(language, activeChars, weakChars, language === 'en' ? 16 : 14);
    // roundSeed forces a fresh adaptive sequence after each round
  }, [language, activeChars, weakChars, roundSeed]);

  const handleRoundComplete = useCallback(
    (payload: {
      elapsedSec: number;
      metrics: LiveMetrics;
      perKeyStats: Record<string, { attempts: number; errors: number; totalTimeMs: number }>;
    }) => {
      setStateMap((prev) => {
        const cur = prev[language];
        const nextStats = { ...cur.keyStats };
        for (const [k, delta] of Object.entries(payload.perKeyStats)) {
          const ex = nextStats[k] ?? { attempts: 0, errors: 0, totalTimeMs: 0 };
          nextStats[k] = {
            attempts: ex.attempts + delta.attempts,
            errors: ex.errors + delta.errors,
            totalTimeMs: ex.totalTimeMs + delta.totalTimeMs,
          };
        }

        // Gradually unlock a new character when accuracy >= 93% and speed is steady
        const shouldUnlock =
          payload.metrics.accuracy >= 93 &&
          cur.unlockedCount < fullPool.length;
        const updated: SmartLearnState = {
          ...cur,
          keyStats: nextStats,
          completedRounds: cur.completedRounds + 1,
          unlockedCount: shouldUnlock ? cur.unlockedCount + 1 : cur.unlockedCount,
          lastWpm: payload.metrics.netWpm,
          lastAccuracy: payload.metrics.accuracy,
        };
        storageService.saveSmartLearn(updated);
        return { ...prev, [language]: updated };
      });

      onRecordSession({
        id: `sl-${Date.now()}`,
        timestamp: new Date().toISOString(),
        source: 'smart-learn',
        language,
        modeLabel: `Smart Learn`,
        wpm: payload.metrics.netWpm,
        grossWpm: payload.metrics.grossWpm,
        cpm: payload.metrics.cpm,
        accuracy: payload.metrics.accuracy,
        correctChars: payload.metrics.correctChars,
        incorrectChars: payload.metrics.incorrectChars,
        durationSec: Math.round(payload.elapsedSec),
      });
    },
    [language, fullPool.length, onRecordSession]
  );

  const handleResetProgress = () => {
    const fresh = defaultSmartLearn(language);
    storageService.saveSmartLearn(fresh);
    setStateMap((prev) => ({ ...prev, [language]: fresh }));
    setRoundSeed((s) => s + 1);
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4 pb-6 border-b border-[#1E2228]">
        <div>
          <h2 className="text-2xl font-semibold text-[#E8EAED] tracking-tight">
            {language === 'en' ? 'English Smart Learn' : 'বাংলা Smart Learn'}
          </h2>
          <p className="text-sm text-[#8B929E] mt-1">
            Adaptive drills prioritize weak or slower characters and unlock new keys as accuracy crosses 93%.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1 bg-[#181B1F] p-1 rounded-lg border border-[#242930]">
            <button
              type="button"
              onClick={() => onLanguageChange('en')}
              className={`px-3 py-1.5 rounded-md text-xs font-medium cursor-pointer transition-colors ${
                language === 'en' ? 'bg-[#262B33] text-[#E5A93C]' : 'text-[#8B929E] hover:text-[#E8EAED]'
              }`}
            >
              English
            </button>
            <button
              type="button"
              onClick={() => onLanguageChange('bn')}
              className={`px-3 py-1.5 rounded-md text-xs font-medium font-bengali cursor-pointer transition-colors ${
                language === 'bn' ? 'bg-[#262B33] text-[#E5A93C]' : 'text-[#8B929E] hover:text-[#E8EAED]'
              }`}
            >
              বাংলা
            </button>
          </div>
          <button
            type="button"
            onClick={handleResetProgress}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md text-xs text-[#8B929E] hover:text-[#E8EAED] hover:bg-[#1C2026] transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset stage
          </button>
        </div>
      </div>

      {/* Key mastery progress strip */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#8B929E]">
          <span>
            Unlocked keys:{' '}
            <strong className="text-[#E8EAED] tabular-nums">
              {current.unlockedCount} / {fullPool.length}
            </strong>
            {' · '}Completed rounds:{' '}
            <strong className="text-[#E8EAED] tabular-nums">{current.completedRounds}</strong>
          </span>
          <span>
            Focused weak keys:{' '}
            <span className={language === 'bn' ? 'font-bengali text-[#E5A93C]' : 'font-mono text-[#E5A93C] uppercase'}>
              {weakChars.join('  ')}
            </span>
          </span>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {fullPool.map((ch, idx) => {
            const unlocked = idx < current.unlockedCount;
            const st = current.keyStats[ch.toLowerCase()];
            const accuracy =
              st && st.attempts > 0
                ? Math.round(((st.attempts - st.errors) / st.attempts) * 100)
                : null;
            const isWeak = unlocked && weakChars.includes(ch);
            return (
              <div
                key={ch}
                title={
                  unlocked
                    ? accuracy !== null
                      ? `${ch}: ${accuracy}% accuracy (${st.attempts} hits)`
                      : `${ch}: waiting for data`
                    : `${ch}: locked`
                }
                className={`w-9 h-9 rounded-md flex flex-col items-center justify-center border text-xs transition-colors ${
                  !unlocked
                    ? 'bg-[#14171A] border-[#1E2228] text-[#454C57]'
                    : isWeak
                    ? 'bg-[#E5A93C]/12 border-[#E5A93C]/50 text-[#E5A93C]'
                    : accuracy !== null && accuracy >= 95
                    ? 'bg-[#5BBD8C]/10 border-[#5BBD8C]/40 text-[#E8EAED]'
                    : 'bg-[#181B1F] border-[#282E37] text-[#C8CDD6]'
                }`}
              >
                <span className={language === 'bn' ? 'font-bengali text-sm leading-none' : 'font-mono uppercase text-[11px]'}>
                  {ch}
                </span>
                {unlocked && accuracy !== null && (
                  <span className="text-[8px] font-mono tabular-nums text-[#8B929E] leading-none mt-0.5">
                    {accuracy}%
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Adaptive Typing Engine */}
      <TypingEngine
        targetText={drillText}
        language={language}
        timeLimitSec={null}
        onActiveCharChange={setActiveChar}
        onComplete={handleRoundComplete}
        onNextPrompt={() => setRoundSeed((s) => s + 1)}
        showExtendedStats
      />

      <VirtualKeyboard activeChar={activeChar} mode={language === 'bn' ? 'bijoy' : 'en'} />

      <p className="text-xs text-[#6B7280]">
        Progress is stored locally in this browser for preview. Connect Supabase to sync Smart Learn stages across devices.
      </p>
    </div>
  );
}
