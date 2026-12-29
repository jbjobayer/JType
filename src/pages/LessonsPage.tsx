import { useMemo, useState } from 'react';
import { CheckCircle2, Circle, BookOpen, ArrowRight } from 'lucide-react';
import type {
  BengaliLayout,
  Language,
  LessonItem,
  LessonProgressEntry,
  NavTab,
  TypingSessionRecord,
} from '../types';
import { TypingEngine } from '../components/TypingEngine';
import { VirtualKeyboard } from '../components/VirtualKeyboard';
import { SmartLearnView } from './SmartLearnView';
import type { LiveMetrics } from '../utils/typingMetrics';

interface LessonsPageProps {
  lessons: LessonItem[];
  lessonProgress: Record<string, LessonProgressEntry>;
  onStageComplete: (lessonId: string, stageId: string, wpm: number, accuracy: number) => void;
  onRecordSession: (record: TypingSessionRecord) => void;
  onNavigate: (tab: NavTab) => void;
}

export function LessonsPage({
  lessons,
  lessonProgress,
  onStageComplete,
  onRecordSession,
  onNavigate,
}: LessonsPageProps) {
  const [subMode, setSubMode] = useState<'book' | 'smart'>('book');
  const [language, setLanguage] = useState<Language>('en');
  const [bnLayout, setBnLayout] = useState<BengaliLayout>('unicode');
  const [selectedLessonId, setSelectedLessonId] = useState<string>('en-lesson-1');
  const [selectedStageIdx, setSelectedStageIdx] = useState<number>(0);
  const [activeChar, setActiveChar] = useState<string>('');
  const [customDraft, setCustomDraft] = useState<string>('');
  const [useTempPractice, setUseTempPractice] = useState<boolean>(false);

  const filteredLessons = useMemo(
    () => lessons.filter((l) => l.language === language).sort((a, b) => a.order - b.order),
    [lessons, language]
  );

  const activeLesson =
    filteredLessons.find((l) => l.id === selectedLessonId) ?? filteredLessons[0];
  const activeStage = activeLesson?.stages[selectedStageIdx] ?? activeLesson?.stages[0];
  const progressForLesson = activeLesson ? lessonProgress[activeLesson.id] : undefined;

  const effectiveText =
    activeStage?.practiceText.trim().length > 0
      ? activeStage.practiceText.trim()
      : useTempPractice
      ? customDraft.trim()
      : '';

  const handleLanguageSwitch = (lang: Language) => {
    setLanguage(lang);
    const first = lessons.find((l) => l.language === lang);
    if (first) {
      setSelectedLessonId(first.id);
      setSelectedStageIdx(0);
      setUseTempPractice(false);
    }
  };

  const handleComplete = (payload: { elapsedSec: number; metrics: LiveMetrics }) => {
    if (!activeLesson || !activeStage) return;
    onStageComplete(activeLesson.id, activeStage.id, payload.metrics.netWpm, payload.metrics.accuracy);
    onRecordSession({
      id: `les-${Date.now()}`,
      timestamp: new Date().toISOString(),
      source: 'lesson',
      language: activeLesson.language,
      modeLabel: `${activeLesson.label} · ${activeStage.type}`,
      wpm: payload.metrics.netWpm,
      grossWpm: payload.metrics.grossWpm,
      cpm: payload.metrics.cpm,
      accuracy: payload.metrics.accuracy,
      correctChars: payload.metrics.correctChars,
      incorrectChars: payload.metrics.incorrectChars,
      durationSec: Math.round(payload.elapsedSec),
    });
  };

  return (
    <div className="space-y-8">
      {/* Section Header + mode switch */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold text-[#E8EAED] tracking-tight">
            {subMode === 'book' ? 'Lessons' : 'Smart Learn'}
          </h1>
          <p className="text-sm text-[#A8C2B9] mt-1">
            {subMode === 'book'
              ? 'Structured English and Bengali lessons starting from Lesson 1 / পাঠ-১.'
              : 'Adaptive key-by-key practice inspired by Keybr.'}
          </p>
        </div>

        <div className="flex items-center gap-1 bg-[#144939] p-1 rounded-lg border border-[#225F4D]">
          <button
            type="button"
            onClick={() => setSubMode('book')}
            className={`px-4 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
              subMode === 'book'
                ? 'bg-[#5B9BF0] text-[#0D1117] font-semibold'
                : 'text-[#A8C2B9] hover:text-[#E8EAED]'
            }`}
          >
            Book Lessons
          </button>
          <button
            type="button"
            onClick={() => setSubMode('smart')}
            className={`px-4 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
              subMode === 'smart'
                ? 'bg-[#5B9BF0] text-[#0D1117] font-semibold'
                : 'text-[#A8C2B9] hover:text-[#E8EAED]'
            }`}
          >
            Smart Learn
          </button>
        </div>
      </div>

      {subMode === 'smart' ? (
        <SmartLearnView
          language={language}
          onLanguageChange={setLanguage}
          onRecordSession={onRecordSession}
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Lesson Sequence Sidebar */}
          <aside className="lg:col-span-4 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1 bg-[#144939] p-1 rounded-lg border border-[#225F4D]">
                <button
                  type="button"
                  onClick={() => handleLanguageSwitch('en')}
                  className={`px-3 py-1.5 rounded-md text-xs font-medium cursor-pointer transition-colors ${
                    language === 'en' ? 'bg-[#246350] text-[#5B9BF0]' : 'text-[#A8C2B9] hover:text-[#E8EAED]'
                  }`}
                >
                  English
                </button>
                <button
                  type="button"
                  onClick={() => handleLanguageSwitch('bn')}
                  className={`px-3 py-1.5 rounded-md text-xs font-medium font-bengali cursor-pointer transition-colors ${
                    language === 'bn' ? 'bg-[#246350] text-[#5B9BF0]' : 'text-[#A8C2B9] hover:text-[#E8EAED]'
                  }`}
                >
                  বাংলা
                </button>
              </div>

              {language === 'bn' && (
                <div className="flex items-center gap-1 text-xs">
                  <button
                    type="button"
                    onClick={() => setBnLayout('unicode')}
                    className={`px-2 py-1 rounded cursor-pointer ${
                      bnLayout === 'unicode' ? 'text-[#5B9BF0] bg-[#5B9BF0]/10' : 'text-[#A8C2B9]'
                    }`}
                  >
                    Unicode
                  </button>
                  <button
                    type="button"
                    onClick={() => setBnLayout('bijoy')}
                    className={`px-2 py-1 rounded cursor-pointer ${
                      bnLayout === 'bijoy' ? 'text-[#5B9BF0] bg-[#5B9BF0]/10' : 'text-[#A8C2B9]'
                    }`}
                  >
                    Bijoy Map
                  </button>
                </div>
              )}
            </div>

            <div className="divide-y divide-[#1C5544] border-y border-[#1C5544]">
              {filteredLessons.map((lesson) => {
                const prog = lessonProgress[lesson.id];
                const completedCount = prog?.completedStageIds.length ?? 0;
                const isSelected = activeLesson?.id === lesson.id;
                const suppliedCount = lesson.stages.filter((s) => s.practiceText.trim().length > 0).length;

                return (
                  <button
                    key={lesson.id}
                    type="button"
                    onClick={() => {
                      setSelectedLessonId(lesson.id);
                      setSelectedStageIdx(0);
                      setUseTempPractice(false);
                    }}
                    className={`w-full text-left py-4 px-3 transition-colors cursor-pointer ${
                      isSelected ? 'bg-[#144939]' : 'hover:bg-[#124436]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`text-sm font-semibold ${
                          lesson.language === 'bn' ? 'font-bengali' : ''
                        } ${isSelected ? 'text-[#5B9BF0]' : 'text-[#E8EAED]'}`}
                      >
                        {lesson.label}
                      </span>
                      <span className="text-xs text-[#8AA99D] tabular-nums">
                        {completedCount}/{lesson.stages.length} done
                      </span>
                    </div>
                    <p
                      className={`text-xs text-[#A8C2B9] mt-1 ${
                        lesson.language === 'bn' ? 'font-bengali' : ''
                      }`}
                    >
                      {lesson.title}
                    </p>
                    <p className="text-[11px] text-[#7A9D90] mt-1">
                      {suppliedCount === 0
                        ? 'Awaiting supplied book text'
                        : `${suppliedCount}/${lesson.stages.length} exercises added`}
                    </p>
                  </button>
                );
              })}
            </div>
          </aside>

          {/* Active Lesson Workspace */}
          <section className="lg:col-span-8 space-y-6">
            {activeLesson && activeStage && (
              <>
                <div className="pb-5 border-b border-[#1C5544]">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="text-xs text-[#A8C2B9] mb-1">
                        {activeLesson.label} · {activeLesson.layoutNote}
                      </p>
                      <h2
                        className={`text-2xl font-semibold text-[#E8EAED] ${
                          activeLesson.language === 'bn' ? 'font-bengali' : ''
                        }`}
                      >
                        {activeLesson.title}
                      </h2>
                    </div>
                    {progressForLesson && progressForLesson.bestWpm > 0 && (
                      <div className="text-right text-xs text-[#A8C2B9] tabular-nums">
                        Best: <strong className="text-[#5B9BF0]">{progressForLesson.bestWpm} WPM</strong>
                        {' · '}
                        {progressForLesson.bestAccuracy}%
                      </div>
                    )}
                  </div>

                  {/* 6-Stage exercise tabs */}
                  <div className="flex flex-wrap gap-2 mt-5">
                    {activeLesson.stages.map((stage, idx) => {
                      const done = progressForLesson?.completedStageIds.includes(stage.id);
                      const isActive = idx === selectedStageIdx;
                      return (
                        <button
                          key={stage.id}
                          type="button"
                          onClick={() => {
                            setSelectedStageIdx(idx);
                            setUseTempPractice(false);
                          }}
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                            isActive
                              ? 'bg-[#23614E] text-[#5B9BF0]'
                              : 'text-[#A8C2B9] hover:text-[#E8EAED] hover:bg-[#144939]'
                          }`}
                        >
                          {done ? (
                            <CheckCircle2 className="w-3.5 h-3.5 text-[#9FB8DC]" />
                          ) : (
                            <Circle className="w-3.5 h-3.5 text-[#4B525E]" />
                          )}
                          <span>{idx + 1}. {stage.type.replace('-', ' ')}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Stage Description */}
                <div>
                  <h3
                    className={`text-base font-medium text-[#E8EAED] ${
                      activeLesson.language === 'bn' ? 'font-bengali' : ''
                    }`}
                  >
                    {activeStage.title}
                  </h3>
                  <p
                    className={`text-sm text-[#A8C2B9] mt-1 ${
                      activeLesson.language === 'bn' ? 'font-bengali' : ''
                    }`}
                  >
                    {activeStage.description}
                  </p>
                </div>

                {effectiveText ? (
                  <>
                    <TypingEngine
                      targetText={effectiveText}
                      language={activeLesson.language}
                      timeLimitSec={null}
                      onComplete={handleComplete}
                      onActiveCharChange={setActiveChar}
                      onNextPrompt={
                        selectedStageIdx < activeLesson.stages.length - 1
                          ? () => setSelectedStageIdx((i) => i + 1)
                          : undefined
                      }
                      compact
                    />
                    <VirtualKeyboard
                      activeChar={activeChar}
                      mode={activeLesson.language === 'bn' ? 'bijoy' : 'en'}
                    />
                  </>
                ) : (
                  /* Honest missing book content state */
                  <div className="rounded-xl bg-[#134637] border border-[#225F4D] p-6 sm:p-8 space-y-5">
                    <div className="flex items-start gap-3">
                      <BookOpen className="w-5 h-5 text-[#5B9BF0] shrink-0 mt-0.5" />
                      <div className="space-y-1.5">
                        <p className="text-sm font-medium text-[#E8EAED]">
                          Book content not yet supplied for {activeLesson.label} ({activeStage.type})
                        </p>
                        <p className="text-sm text-[#A8C2B9] leading-relaxed">
                          To keep Jtype faithful to your typing book, this exercise is left empty instead of fabricating textbook drills. You can paste the exact exercise text below for an instant session, or save it to this lesson inside the Admin Panel.
                        </p>
                      </div>
                    </div>

                    <textarea
                      value={customDraft}
                      onChange={(e) => setCustomDraft(e.target.value)}
                      rows={3}
                      placeholder={
                        activeLesson.language === 'bn'
                          ? 'এখানে বইয়ের মূল অনুশীলন পাঠ্য পেস্ট করুন...'
                          : 'Paste exact exercise text from your book here...'
                      }
                      className={`w-full rounded-lg bg-[#0E3B2E] border border-[#296A56] px-4 py-3 text-sm text-[#E8EAED] placeholder:text-[#7A9D90] focus:border-[#5B9BF0] outline-none ${
                        activeLesson.language === 'bn' ? 'font-bengali' : 'font-mono'
                      }`}
                    />

                    <div className="flex flex-wrap items-center gap-3">
                      <button
                        type="button"
                        disabled={customDraft.trim().length === 0}
                        onClick={() => setUseTempPractice(true)}
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#5B9BF0] text-[#0D1117] text-sm font-semibold hover:bg-[#72ABF5] disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
                      >
                        Practice pasted text
                      </button>
                      <button
                        type="button"
                        onClick={() => onNavigate('admin')}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#1B5342] border border-[#2B6C58] text-sm text-[#E8EAED] hover:bg-[#23614E] transition-colors cursor-pointer"
                      >
                        Manage lesson content in Admin
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                )}
              </>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
