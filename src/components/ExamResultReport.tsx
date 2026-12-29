import { ArrowLeft, RotateCcw } from 'lucide-react';
import type { ExamResultRecord } from '../types';
import { formatDuration } from '../utils/typingMetrics';

interface ExamResultReportProps {
  result: ExamResultRecord;
  previousResults: ExamResultRecord[];
  onRetake: () => void;
  onBackToList: () => void;
}

export function ExamResultReport({
  result,
  previousResults,
  onRetake,
  onBackToList,
}: ExamResultReportProps) {
  const prevSameLang = previousResults.find(
    (item) => item.id !== result.id && item.language === result.language
  );

  return (
    <div className="w-full max-w-4xl mx-auto">
      <div className="pb-6 border-b border-[#242930]">
        <p className="text-xs text-[#8B929E] mb-2">
          {result.language === 'bn' ? 'পরীক্ষার ফলাফল · বাংলা' : 'Examination Report · English'}
        </p>
        <h2 className="text-2xl sm:text-3xl font-semibold text-[#E8EAED] tracking-tight">
          {result.examTitle}
        </h2>
        <p className="text-sm text-[#8B929E] mt-1.5">
          Result classification: <span className="text-[#E5A93C] font-medium">{result.statusLabel}</span>
          {' · '}Local browser record (connect Supabase for verified persistent exam history)
        </p>
      </div>

      {/* Primary KPI row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-8 py-8 border-b border-[#242930]">
        <div>
          <p className="text-xs text-[#8B929E] mb-1">Net speed</p>
          <p className="text-4xl sm:text-5xl font-semibold text-[#E5A93C] tabular-nums">
            {result.netWpm}
          </p>
          <p className="text-xs text-[#6B7280] mt-1">WPM</p>
        </div>
        <div>
          <p className="text-xs text-[#8B929E] mb-1">Gross speed</p>
          <p className="text-4xl sm:text-5xl font-semibold text-[#E8EAED] tabular-nums">
            {result.grossWpm}
          </p>
          <p className="text-xs text-[#6B7280] mt-1">WPM</p>
        </div>
        <div>
          <p className="text-xs text-[#8B929E] mb-1">Accuracy</p>
          <p className="text-4xl sm:text-5xl font-semibold text-[#E8EAED] tabular-nums">
            {result.accuracy}%
          </p>
          <p className="text-xs text-[#6B7280] mt-1">{result.cpm} CPM</p>
        </div>
        <div>
          <p className="text-xs text-[#8B929E] mb-1">Total time</p>
          <p className="text-3xl sm:text-4xl font-semibold text-[#E8EAED] tabular-nums pt-1">
            {formatDuration(result.elapsedSec)}
          </p>
          <p className="text-xs text-[#6B7280] mt-1">of {formatDuration(result.totalTimeSec)}</p>
        </div>
      </div>

      {/* Detailed Breakdown */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-12 gap-y-4 py-7 border-b border-[#242930] text-sm">
        <div className="flex items-center justify-between py-1.5 border-b border-[#1D2127]">
          <span className="text-[#8B929E]">Correct characters</span>
          <span className="font-mono tabular-nums text-[#5BBD8C]">{result.correctChars}</span>
        </div>
        <div className="flex items-center justify-between py-1.5 border-b border-[#1D2127]">
          <span className="text-[#8B929E]">Incorrect characters</span>
          <span className="font-mono tabular-nums text-[#E05A5A]">{result.incorrectChars}</span>
        </div>
        <div className="flex items-center justify-between py-1.5 border-b border-[#1D2127]">
          <span className="text-[#8B929E]">Omitted characters</span>
          <span className="font-mono tabular-nums text-[#E8EAED]">{result.omittedChars}</span>
        </div>
        <div className="flex items-center justify-between py-1.5 border-b border-[#1D2127]">
          <span className="text-[#8B929E]">Omitted words</span>
          <span className="font-mono tabular-nums text-[#E8EAED]">{result.omittedWords}</span>
        </div>
        <div className="flex items-center justify-between py-1.5 border-b border-[#1D2127]">
          <span className="text-[#8B929E]">Typed words / Total words</span>
          <span className="font-mono tabular-nums text-[#E8EAED]">
            {result.typedWords} / {result.totalWords}
          </span>
        </div>
        <div className="flex items-center justify-between py-1.5 border-b border-[#1D2127]">
          <span className="text-[#8B929E]">Characters per minute</span>
          <span className="font-mono tabular-nums text-[#E8EAED]">{result.cpm}</span>
        </div>
      </div>

      {/* Previous result comparison */}
      {prevSameLang && (
        <div className="py-6 border-b border-[#242930] text-sm">
          <p className="text-xs text-[#8B929E] mb-2">Comparison with your previous local attempt</p>
          <div className="flex flex-wrap items-center gap-x-8 gap-y-2 tabular-nums">
            <span className="text-[#C8CDD6]">
              Net WPM delta:{' '}
              <strong className={result.netWpm >= prevSameLang.netWpm ? 'text-[#5BBD8C]' : 'text-[#E05A5A]'}>
                {result.netWpm >= prevSameLang.netWpm ? '+' : ''}
                {result.netWpm - prevSameLang.netWpm}
              </strong>
            </span>
            <span className="text-[#C8CDD6]">
              Accuracy delta:{' '}
              <strong className={result.accuracy >= prevSameLang.accuracy ? 'text-[#5BBD8C]' : 'text-[#E05A5A]'}>
                {result.accuracy >= prevSameLang.accuracy ? '+' : ''}
                {result.accuracy - prevSameLang.accuracy}%
              </strong>
            </span>
          </div>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-3 pt-7">
        <button
          type="button"
          onClick={onRetake}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#E5A93C] text-[#111315] text-sm font-semibold hover:bg-[#F0B850] transition-colors cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" />
          Retake exam
        </button>
        <button
          type="button"
          onClick={onBackToList}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#1C2026] text-[#E8EAED] border border-[#2B313A] text-sm font-medium hover:bg-[#242931] transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to exams
        </button>
      </div>
    </div>
  );
}
