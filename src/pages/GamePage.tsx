import { useCallback, useEffect, useRef, useState } from 'react';
import { Play, RotateCcw, Heart } from 'lucide-react';
import type { Language, TypingSessionRecord } from '../types';
import { BENGALI_WORDS, ENGLISH_WORDS } from '../data/wordBanks';
import { normalizeUnicode } from '../utils/typingMetrics';

type Difficulty = 'easy' | 'medium' | 'hard';
type GameStatus = 'idle' | 'playing' | 'gameover';

interface ActiveWord {
  id: number;
  text: string;
  x: number; // percentage 8..82
  y: number; // percentage 0..100
  speed: number;
}

const DIFFICULTY_CFG: Record<
  Difficulty,
  { label: string; spawnMs: number; baseSpeed: number; maxWords: number; pts: number }
> = {
  easy: { label: 'Easy', spawnMs: 2500, baseSpeed: 6.5, maxWords: 6, pts: 10 },
  medium: { label: 'Medium', spawnMs: 1800, baseSpeed: 9.5, maxWords: 8, pts: 15 },
  hard: { label: 'Hard', spawnMs: 1250, baseSpeed: 13.0, maxWords: 10, pts: 25 },
};

interface GamePageProps {
  onRecordSession: (record: TypingSessionRecord) => void;
}

export function GamePage({ onRecordSession }: GamePageProps) {
  const [language, setLanguage] = useState<Language>('en');
  const [difficulty, setDifficulty] = useState<Difficulty>('easy');
  const [status, setStatus] = useState<GameStatus>('idle');
  const [words, setWords] = useState<ActiveWord[]>([]);
  const [typed, setTyped] = useState('');
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [lives, setLives] = useState(5);
  const [hits, setHits] = useState(0);
  const [charsTyped, setCharsTyped] = useState(0);
  const [errors, setErrors] = useState(0);
  const [elapsedSec, setElapsedSec] = useState(0);

  const idCounterRef = useRef(1);
  const startTimeRef = useRef<number>(0);
  const spawnAccRef = useRef<number>(0);
  const lastFrameRef = useRef<number>(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const wordsRef = useRef<ActiveWord[]>([]);
  wordsRef.current = words;

  const statsRef = useRef({ score: 0, hits: 0, charsTyped: 0, errors: 0, elapsedSec: 0 });
  statsRef.current = { score, hits, charsTyped, errors, elapsedSec };

  const pickWord = useCallback(() => {
    const bank = language === 'en' ? ENGLISH_WORDS : BENGALI_WORDS;
    const pool =
      difficulty === 'easy'
        ? bank.filter((w) => Array.from(w).length <= 6)
        : bank;
    const chosen = pool[Math.floor(Math.random() * pool.length)] ?? bank[0];
    return chosen;
  }, [language, difficulty]);

  const spawnWord = useCallback(() => {
    const cfg = DIFFICULTY_CFG[difficulty];
    setWords((prev) => {
      if (prev.length >= cfg.maxWords) return prev;
      const word: ActiveWord = {
        id: idCounterRef.current++,
        text: pickWord(),
        x: 8 + Math.random() * 68,
        y: 2,
        speed: cfg.baseSpeed + Math.random() * 2.5,
      };
      return [...prev, word];
    });
  }, [difficulty, pickWord]);

  const startGame = () => {
    setWords([]);
    setTyped('');
    setScore(0);
    setStreak(0);
    setLives(5);
    setHits(0);
    setCharsTyped(0);
    setErrors(0);
    setElapsedSec(0);
    spawnAccRef.current = 0;
    startTimeRef.current = performance.now();
    lastFrameRef.current = performance.now();
    setStatus('playing');
    window.setTimeout(() => {
      spawnWord();
      inputRef.current?.focus({ preventScroll: true });
    }, 30);
  };

  // End game recorder
  useEffect(() => {
    if (status !== 'gameover') return;
    const s = statsRef.current;
    const mins = Math.max(s.elapsedSec / 60, 0.08);
    const wpm = Math.round(s.charsTyped / 5 / mins);
    const totalAttempts = s.charsTyped + s.errors;
    const acc = totalAttempts === 0 ? 100 : Math.round((s.charsTyped / totalAttempts) * 100);
    onRecordSession({
      id: `game-${Date.now()}`,
      timestamp: new Date().toISOString(),
      source: 'game',
      language,
      modeLabel: `Wordfall · ${DIFFICULTY_CFG[difficulty].label}`,
      wpm,
      grossWpm: wpm,
      cpm: Math.round(s.charsTyped / mins),
      accuracy: acc,
      correctChars: s.charsTyped,
      incorrectChars: s.errors,
      durationSec: Math.round(s.elapsedSec),
    });
  }, [status, language, difficulty, onRecordSession]);

  // Game loop using requestAnimationFrame
  useEffect(() => {
    if (status !== 'playing') return;
    const cfg = DIFFICULTY_CFG[difficulty];
    let frameId = 0;

    const tick = (now: number) => {
      const dtSec = Math.min(0.1, (now - lastFrameRef.current) / 1000);
      lastFrameRef.current = now;
      setElapsedSec((now - startTimeRef.current) / 1000);

      spawnAccRef.current += dtSec * 1000;
      const dynamicSpawnMs = Math.max(750, cfg.spawnMs - (now - startTimeRef.current) * 0.015);
      if (spawnAccRef.current >= dynamicSpawnMs) {
        spawnAccRef.current = 0;
        spawnWord();
      }

      let missedCount = 0;
      setWords((prev) => {
        const next: ActiveWord[] = [];
        for (const w of prev) {
          const nextY = w.y + w.speed * dtSec;
          if (nextY >= 92) {
            missedCount++;
          } else {
            next.push({ ...w, y: nextY });
          }
        }
        return next;
      });

      if (missedCount > 0) {
        setStreak(0);
        setLives((prev) => {
          const updated = Math.max(0, prev - missedCount);
          if (updated === 0) setStatus('gameover');
          return updated;
        });
      }

      frameId = window.requestAnimationFrame(tick);
    };

    frameId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(frameId);
  }, [status, difficulty, spawnWord]);

  const handleTyping = (value: string, composing = false) => {
    if (status !== 'playing') return;
    const clean = value.trimStart();
    if (composing) {
      setTyped(clean);
      return;
    }
    const cleanNorm = normalizeUnicode(clean);
    const prevNorm = normalizeUnicode(typed);
    if (cleanNorm.length > prevNorm.length) {
      const prefixMatch = words.some((w) => normalizeUnicode(w.text).startsWith(cleanNorm));
      if (!prefixMatch) {
        setErrors((e) => e + 1);
      }
    }

    const match = words.find((w) => normalizeUnicode(w.text) === cleanNorm);
    if (match) {
      const cfg = DIFFICULTY_CFG[difficulty];
      const nextStreak = streak + 1;
      setWords((prev) => prev.filter((w) => w.id !== match.id));
      setScore((s) => s + cfg.pts + Math.min(20, nextStreak * 2));
      setStreak(nextStreak);
      setHits((h) => h + 1);
      setCharsTyped((c) => c + Array.from(normalizeUnicode(match.text)).length);
      setTyped('');
      if (words.length <= 1) spawnWord();
    } else {
      setTyped(clean);
    }
  };

  const liveWpm =
    elapsedSec > 1 ? Math.round((charsTyped / 5) / (elapsedSec / 60)) : 0;
  const totalAttempts = charsTyped + errors;
  const liveAccuracy =
    totalAttempts === 0 ? 100 : Math.round((charsTyped / totalAttempts) * 100);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-[#1C5544]">
        <div>
          <h1 className="text-3xl font-semibold text-[#E8EAED] tracking-tight">
            Wordfall
          </h1>
          <p className="text-sm text-[#A8C2B9] mt-1">
            Type falling words accurately before they reach the baseline.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1 bg-[#144939] p-1 rounded-lg border border-[#225F4D]">
            <button
              type="button"
              disabled={status === 'playing'}
              onClick={() => setLanguage('en')}
              className={`px-3 py-1.5 rounded-md text-xs font-medium cursor-pointer transition-colors disabled:opacity-50 ${
                language === 'en' ? 'bg-[#246350] text-[#5B9BF0]' : 'text-[#A8C2B9] hover:text-[#E8EAED]'
              }`}
            >
              English
            </button>
            <button
              type="button"
              disabled={status === 'playing'}
              onClick={() => setLanguage('bn')}
              className={`px-3 py-1.5 rounded-md text-xs font-medium font-bengali cursor-pointer transition-colors disabled:opacity-50 ${
                language === 'bn' ? 'bg-[#246350] text-[#5B9BF0]' : 'text-[#A8C2B9] hover:text-[#E8EAED]'
              }`}
            >
              বাংলা
            </button>
          </div>

          <div className="flex items-center gap-1 bg-[#144939] p-1 rounded-lg border border-[#225F4D]">
            {(Object.keys(DIFFICULTY_CFG) as Difficulty[]).map((d) => (
              <button
                key={d}
                type="button"
                disabled={status === 'playing'}
                onClick={() => setDifficulty(d)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium cursor-pointer transition-colors disabled:opacity-50 ${
                  difficulty === d
                    ? 'bg-[#246350] text-[#E8EAED]'
                    : 'text-[#A8C2B9] hover:text-[#E8EAED]'
                }`}
              >
                {DIFFICULTY_CFG[d].label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Live Game Stats */}
      <div className="flex flex-wrap items-center justify-between gap-4 text-sm tabular-nums">
        <div className="flex flex-wrap items-center gap-x-7 gap-y-2 text-[#A8C2B9]">
          <span>
            Score <strong className="text-[#5B9BF0] font-semibold ml-1 text-base">{score}</strong>
          </span>
          <span>
            Words <strong className="text-[#E8EAED] font-medium ml-1">{hits}</strong>
          </span>
          <span>
            Streak <strong className="text-[#E8EAED] font-medium ml-1">{streak}</strong>
          </span>
          <span>
            WPM <strong className="text-[#E8EAED] font-medium ml-1">{liveWpm}</strong>
          </span>
          <span>
            Accuracy <strong className="text-[#E8EAED] font-medium ml-1">{liveAccuracy}%</strong>
          </span>
        </div>

        <div className="flex items-center gap-1.5" aria-label={`Lives remaining: ${lives}`}>
          {Array.from({ length: 5 }).map((_, i) => (
            <Heart
              key={i}
              className={`w-4 h-4 transition-colors ${
                i < lives ? 'text-[#F08080] fill-[#F08080]' : 'text-[#2B6C58]'
              }`}
            />
          ))}
        </div>
      </div>

      {/* Play Stage */}
      <div
        onClick={() => inputRef.current?.focus({ preventScroll: true })}
        className="relative w-full h-[380px] sm:h-[430px] rounded-xl bg-[#124436] border border-[#225F4D] overflow-hidden cursor-text"
      >
        {/* Falling words */}
        {status === 'playing' &&
          words.map((word) => {
            const normWord = normalizeUnicode(word.text);
            const normTyped = normalizeUnicode(typed);
            const isMatchedPrefix = normTyped.length > 0 && normWord.startsWith(normTyped);
            const matchedPart = language === 'en' && isMatchedPrefix ? typed : '';
            const restPart = language === 'en' && isMatchedPrefix ? word.text.slice(typed.length) : word.text;
            return (
              <div
                key={word.id}
                lang={language === 'bn' ? 'bn' : 'en'}
                style={{ left: `${word.x}%`, top: `${word.y}%` }}
                className={`absolute -translate-x-1/2 px-2.5 py-1 rounded-md border transition-colors whitespace-nowrap select-none ${
                  language === 'bn' ? 'font-bengali text-lg' : 'font-mono text-base'
                } ${
                  isMatchedPrefix
                    ? 'bg-[#205B49] border-[#5B9BF0]/70 text-[#F0F2F5]'
                    : 'bg-[#164E3D]/90 border-[#276653] text-[#C8CDD6]'
                }`}
              >
                {language === 'bn' ? (
                  word.text
                ) : (
                  <>
                    {matchedPart && <span className="text-[#5B9BF0]">{matchedPart}</span>}
                    <span>{restPart}</span>
                  </>
                )}
              </div>
            );
          })}

        {/* Baseline */}
        <div className="absolute left-0 right-0 bottom-12 h-[1px] bg-[#2B6C58]" />

        {/* Idle Overlay */}
        {status === 'idle' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-5 px-6 text-center">
            <p className="text-base text-[#C8CDD6] max-w-md">
              Choose English or বাংলা and select your difficulty above, then press Start to begin.
            </p>
            <button
              type="button"
              onClick={startGame}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg bg-[#5B9BF0] text-[#0D1117] text-sm font-semibold hover:bg-[#72ABF5] transition-colors cursor-pointer"
            >
              <Play className="w-4 h-4 fill-current" />
              Start game
            </button>
          </div>
        )}

        {/* Game Over Overlay */}
        {status === 'gameover' && (
          <div className="absolute inset-0 bg-[#0E3B2E]/88 backdrop-blur-[2px] flex flex-col items-center justify-center gap-6 px-6 text-center">
            <div>
              <p className="text-xs text-[#A8C2B9] mb-1">Game complete</p>
              <p className="text-5xl font-semibold text-[#5B9BF0] tabular-nums">{score}</p>
              <p className="text-sm text-[#A8C2B9] mt-2 tabular-nums">
                {hits} words · {liveWpm} WPM · {liveAccuracy}% accuracy
              </p>
            </div>
            <button
              type="button"
              onClick={startGame}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg bg-[#5B9BF0] text-[#0D1117] text-sm font-semibold hover:bg-[#72ABF5] transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              Play again
            </button>
          </div>
        )}

        {/* Bottom inline typing target bar */}
        <div className="absolute bottom-0 left-0 right-0 h-12 px-4 flex items-center justify-between bg-[#0E3B2E]/90 border-t border-[#1C5544]">
          <input
            ref={inputRef}
            type="text"
            value={typed}
            disabled={status !== 'playing'}
            lang={language === 'bn' ? 'bn' : 'en'}
            onChange={(e) => {
              const nativeEv = e.nativeEvent as InputEvent | undefined;
              handleTyping(e.target.value, Boolean(nativeEv?.isComposing));
            }}
            onCompositionEnd={(e) => handleTyping(e.currentTarget.value, false)}
            placeholder={
              status === 'playing'
                ? language === 'bn'
                  ? 'শব্দটি টাইপ করুন...'
                  : 'Type any falling word...'
                : 'Ready to play'
            }
            aria-label="Game typing input"
            spellCheck={false}
            autoComplete="off"
            className={`w-full bg-transparent text-sm text-[#E8EAED] placeholder:text-[#7A9D90] outline-none ${
              language === 'bn' ? 'font-bengali text-base' : 'font-mono'
            }`}
          />
          {status === 'playing' && (
            <button
              type="button"
              onClick={() => setStatus('gameover')}
              className="text-xs text-[#A8C2B9] hover:text-[#E8EAED] whitespace-nowrap ml-3 cursor-pointer"
            >
              End
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
