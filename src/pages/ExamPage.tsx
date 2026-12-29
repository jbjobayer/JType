import { useMemo, useState } from 'react';
import { Clock, SlidersHorizontal } from 'lucide-react';
import type { ExamConfig, ExamResultRecord, Language } from '../types';
import { TypingEngine } from '../components/TypingEngine';
import { ExamResultReport } from '../components/ExamResultReport';
import { formatDuration, type LiveMetrics } from '../utils/typingMetrics';

interface ExamPageProps {
  exams: ExamConfig[];
  examResults: ExamResultRecord[];
  onRecordExamResult: (result: ExamResultRecord) => void;
}

export function ExamPage({ exams, examResults, onRecordExamResult }: ExamPageProps) {
  const [language, setLanguage] = useState<Language>('en');
  const [selectedExamId, setSelectedExamId] = useState<string | null>(null);
  const [activeExam, setActiveExam] = useState<ExamConfig | null>(null);
  const [latestResult, setLatestResult] = useState<ExamResultRecord | null>(null);
  const [showConfig, setShowConfig] = useState(false);

  // Configurable parameters (no invented official BCC pass thresholds)
  const [customMinutes, setCustomMinutes] = useState<number>(5);
  const [customPenalty, setCustomPenalty] = useState<number>(5);
  const [passWpm, setPassWpm] = useState<string>('');
  const [passAcc, setPassAcc] = useState<string>('');

  const availableExams = useMemo(
    () => exams.filter((e) => e.language === language),
    [exams, language]
  );

  const selectedExam =
    availableExams.find((e) => e.id === selectedExamId) ?? availableExams[0] ?? null;

  const startExam = (exam: ExamConfig) => {
    setCustomMinutes(exam.durationMinutes);
    setCustomPenalty(exam.errorPenaltyChars);
    setLatestResult(null);
    setActiveExam(exam);
  };

  const handleExamComplete = (payload: {
    typed: string;
    elapsedSec: number;
    metrics: LiveMetrics;
  }) => {
    if (!activeExam) return;
    const targetWords = activeExam.passage.trim().split(/\s+/).filter(Boolean).length;
    const typedWords = payload.typed.trim().length > 0 ? payload.typed.trim().split(/\s+/).length : 0;

    const reqWpm = passWpm.trim() ? Number(passWpm) : activeExam.optionalPassWpm;
    const reqAcc = passAcc.trim() ? Number(passAcc) : activeExam.optionalPassAccuracy;

    let statusLabel = 'Completed (no official pass rule configured)';
    if (reqWpm !== null && !Number.isNaN(reqWpm) && reqAcc !== null && !Number.isNaN(reqAcc)) {
      const met = payload.metrics.netWpm >= reqWpm && payload.metrics.accuracy >= reqAcc;
      statusLabel = met
        ? `Met custom target (${reqWpm} WPM, ${reqAcc}%)`
        : `Below custom target (${reqWpm} WPM, ${reqAcc}%)`;
    }

    const record: ExamResultRecord = {
      id: `ex-${Date.now()}`,
      examId: activeExam.id,
      examTitle: activeExam.title,
      language: activeExam.language,
      timestamp: new Date().toISOString(),
      totalTimeSec: customMinutes * 60,
      elapsedSec: Math.round(payload.elapsedSec),
      grossWpm: payload.metrics.grossWpm,
      netWpm: payload.metrics.netWpm,
      cpm: payload.metrics.cpm,
      accuracy: payload.metrics.accuracy,
      correctChars: payload.metrics.correctChars,
      incorrectChars: payload.metrics.incorrectChars,
      omittedChars: payload.metrics.omittedChars,
      omittedWords: payload.metrics.omittedWords,
      typedWords,
      totalWords: targetWords,
      statusLabel,
    };

    setLatestResult(record);
    setActiveExam(null);
    onRecordExamResult(record);
  };

  if (latestResult) {
    return (
      <ExamResultReport
        result={latestResult}
        previousResults={examResults}
        onRetake={() => {
          const match = exams.find((e) => e.id === latestResult.examId);
          if (match) startExam(match);
        }}
        onBackToList={() => setLatestResult(null)}
      />
    );
  }

  if (activeExam) {
    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-[#1E2228]">
          <div>
            <p className="text-xs text-[#8B929E] mb-1">
              {activeExam.language === 'bn' ? 'পরীক্ষা চলছে · বাংলা' : 'Examination in progress · English'}
            </p>
            <h1
              className={`text-2xl font-semibold text-[#E8EAED] ${
                activeExam.language === 'bn' ? 'font-bengali' : ''
              }`}
            >
              {activeExam.title}
            </h1>
          </div>
          <button
            type="button"
            onClick={() => setActiveExam(null)}
            className="text-xs text-[#8B929E] hover:text-[#E8EAED] px-3 py-1.5 rounded-md hover:bg-[#1C2026] transition-colors cursor-pointer"
          >
            Cancel exam
          </button>
        </div>

        <TypingEngine
          targetText={activeExam.passage}
          language={activeExam.language}
          timeLimitSec={customMinutes * 60}
          errorPenaltyChars={customPenalty}
          onComplete={handleExamComplete}
          hideResultPanel
          finishButtonLabel="Submit exam"
          showExtendedStats={false}
        />
      </div>
    );
  }

  return (
    <div className="space-y-10">
      <div className="flex flex-wrap items-end justify-between gap-4 pb-6 border-b border-[#1E2228]">
        <div>
          <h1 className="text-3xl font-semibold text-[#E8EAED] tracking-tight font-bengali">
            পরীক্ষা দিন
          </h1>
          <p className="text-sm text-[#8B929E] mt-1">
            BCC-style timed passage examinations. Exam rules and pass thresholds remain configurable until official criteria are provided.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1 bg-[#181B1F] p-1 rounded-lg border border-[#242930]">
            <button
              type="button"
              onClick={() => {
                setLanguage('en');
                setSelectedExamId(null);
              }}
              className={`px-3.5 py-1.5 rounded-md text-xs font-medium cursor-pointer transition-colors ${
                language === 'en' ? 'bg-[#262B33] text-[#5B9BF0]' : 'text-[#8B929E] hover:text-[#E8EAED]'
              }`}
            >
              English Exam
            </button>
            <button
              type="button"
              onClick={() => {
                setLanguage('bn');
                setSelectedExamId(null);
              }}
              className={`px-3.5 py-1.5 rounded-md text-xs font-medium font-bengali cursor-pointer transition-colors ${
                language === 'bn' ? 'bg-[#262B33] text-[#5B9BF0]' : 'text-[#8B929E] hover:text-[#E8EAED]'
              }`}
            >
              বাংলা পরীক্ষা
            </button>
          </div>

          <button
            type="button"
            onClick={() => setShowConfig((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#181B1F] border border-[#242930] text-xs font-medium text-[#A0A7B3] hover:text-[#E8EAED] transition-colors cursor-pointer whitespace-nowrap"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            Settings
          </button>
        </div>
      </div>

      {/* Optional configurable rules drawer */}
      {showConfig && (
        <div className="rounded-xl bg-[#16191D] border border-[#242930] p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 text-sm">
          <label className="space-y-1.5">
            <span className="text-xs text-[#8B929E] block">Duration (minutes)</span>
            <input
              type="number"
              min={1}
              max={30}
              value={customMinutes}
              onChange={(e) => setCustomMinutes(Math.max(1, Number(e.target.value) || 1))}
              className="w-full rounded-md bg-[#111315] border border-[#2A3038] px-3 py-2 text-[#E8EAED] tabular-nums"
            />
          </label>
          <label className="space-y-1.5">
            <span className="text-xs text-[#8B929E] block">Penalty chars per error</span>
            <input
              type="number"
              min={0}
              max={15}
              value={customPenalty}
              onChange={(e) => setCustomPenalty(Math.max(0, Number(e.target.value) || 0))}
              className="w-full rounded-md bg-[#111315] border border-[#2A3038] px-3 py-2 text-[#E8EAED] tabular-nums"
            />
          </label>
          <label className="space-y-1.5">
            <span className="text-xs text-[#8B929E] block">Custom pass WPM (optional)</span>
            <input
              type="number"
              min={1}
              placeholder="Unset"
              value={passWpm}
              onChange={(e) => setPassWpm(e.target.value)}
              className="w-full rounded-md bg-[#111315] border border-[#2A3038] px-3 py-2 text-[#E8EAED] placeholder:text-[#5D6470] tabular-nums"
            />
          </label>
          <label className="space-y-1.5">
            <span className="text-xs text-[#8B929E] block">Custom pass accuracy % (optional)</span>
            <input
              type="number"
              min={1}
              max={100}
              placeholder="Unset"
              value={passAcc}
              onChange={(e) => setPassAcc(e.target.value)}
              className="w-full rounded-md bg-[#111315] border border-[#2A3038] px-3 py-2 text-[#E8EAED] placeholder:text-[#5D6470] tabular-nums"
            />
          </label>
        </div>
      )}

      {/* Available Exam Sets */}
      <div className="divide-y divide-[#1E2228] border-y border-[#1E2228]">
        {availableExams.map((exam) => {
          const wordCount = exam.passage.trim().split(/\s+/).filter(Boolean).length;
          return (
            <div
              key={exam.id}
              onClick={() => setSelectedExamId(exam.id)}
              className={`py-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-colors ${
                selectedExam?.id === exam.id ? 'bg-[#15181C]/60 -mx-4 px-4 rounded-lg' : ''
              }`}
            >
              <div className="space-y-1.5 max-w-2xl">
                <div className="flex flex-wrap items-center gap-2 text-xs text-[#8B929E]">
                  <span className="inline-flex items-center gap-1 tabular-nums">
                    <Clock className="w-3.5 h-3.5" />
                    {exam.durationMinutes} min
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">{wordCount} words</span>
                  {exam.isSampleConfig && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="text-[#5B9BF0]">Sample configurable passage</span>
                    </>
                  )}
                </div>
                <h2
                  className={`text-lg font-semibold text-[#E8EAED] ${
                    exam.language === 'bn' ? 'font-bengali' : ''
                  }`}
                >
                  {exam.title}
                </h2>
                <p
                  className={`text-sm text-[#8B929E] ${
                    exam.language === 'bn' ? 'font-bengali' : ''
                  }`}
                >
                  {exam.description}
                </p>
              </div>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  startExam(exam);
                }}
                className="px-5 py-2.5 rounded-lg bg-[#5B9BF0] text-[#0D1117] text-sm font-semibold hover:bg-[#72ABF5] transition-colors cursor-pointer whitespace-nowrap shrink-0 self-start sm:self-center"
              >
                Start exam
              </button>
            </div>
          );
        })}
      </div>

      {/* Recent Local Exam History */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-semibold text-[#E8EAED]">Recent exam history</h3>
          <span className="text-xs text-[#6B7280]">Browser local history</span>
        </div>

        {examResults.length === 0 ? (
          <p className="text-sm text-[#8B929E] py-6 border-y border-[#1E2228]">
            No exam attempts recorded in this browser yet. Complete an exam above to generate your detailed speed and accuracy report.
          </p>
        ) : (
          <div className="overflow-x-auto border-y border-[#1E2228]">
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="border-b border-[#1E2228] text-xs text-[#8B929E]">
                  <th className="py-3 pr-4 font-medium">Exam</th>
                  <th className="py-3 px-3 font-medium text-right">Net WPM</th>
                  <th className="py-3 px-3 font-medium text-right">Gross WPM</th>
                  <th className="py-3 px-3 font-medium text-right">Accuracy</th>
                  <th className="py-3 px-3 font-medium text-right">Time</th>
                  <th className="py-3 pl-3 font-medium text-right">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1A1E24]">
                {examResults.slice(0, 8).map((r) => (
                  <tr
                    key={r.id}
                    onClick={() => setLatestResult(r)}
                    className="hover:bg-[#16191D] transition-colors cursor-pointer"
                  >
                    <td className={`py-3 pr-4 text-[#E8EAED] ${r.language === 'bn' ? 'font-bengali' : ''}`}>
                      {r.examTitle}
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums text-[#5B9BF0] font-medium">
                      {r.netWpm}
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums text-[#C8CDD6]">
                      {r.grossWpm}
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums text-[#C8CDD6]">
                      {r.accuracy}%
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums text-[#8B929E]">
                      {formatDuration(r.elapsedSec)}
                    </td>
                    <td className="py-3 pl-3 text-right text-xs text-[#6B7280] tabular-nums whitespace-nowrap">
                      {new Date(r.timestamp).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
