import { useMemo } from 'react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { ArrowRight } from 'lucide-react';
import type {
  ExamResultRecord,
  LessonItem,
  LessonProgressEntry,
  NavTab,
  TypingSessionRecord,
} from '../types';
import { formatDuration, formatTotalTime } from '../utils/typingMetrics';
import { getSupabaseStatus } from '../services/supabaseClient';

interface DashboardPageProps {
  sessions: TypingSessionRecord[];
  examResults: ExamResultRecord[];
  lessons: LessonItem[];
  lessonProgress: Record<string, LessonProgressEntry>;
  onNavigate: (tab: NavTab) => void;
}

export function DashboardPage({
  sessions,
  examResults,
  lessons,
  lessonProgress,
  onNavigate,
}: DashboardPageProps) {
  const dbStatus = getSupabaseStatus();

  const stats = useMemo(() => {
    const totalSec =
      sessions.reduce((acc, s) => acc + s.durationSec, 0) +
      examResults.reduce((acc, e) => acc + e.elapsedSec, 0);
    const avgWpm =
      sessions.length > 0
        ? Math.round(sessions.reduce((acc, s) => acc + s.wpm, 0) / sessions.length)
        : 0;
    const bestWpm = sessions.reduce((max, s) => Math.max(max, s.wpm), 0);
    const avgAcc =
      sessions.length > 0
        ? Math.round(sessions.reduce((acc, s) => acc + s.accuracy, 0) / sessions.length)
        : 0;
    const completedLessons = lessons.filter((l) => {
      const entry = lessonProgress[l.id];
      return entry && entry.completedStageIds.length >= l.stages.length;
    }).length;
    const totalCompletedStages = Object.values(lessonProgress).reduce(
      (sum, entry) => sum + entry.completedStageIds.length,
      0
    );
    const totalStages = lessons.reduce((sum, l) => sum + l.stages.length, 0);

    return {
      totalSec,
      avgWpm,
      bestWpm,
      avgAcc,
      completedLessons,
      totalCompletedStages,
      totalStages,
    };
  }, [sessions, examResults, lessons, lessonProgress]);

  const chartData = useMemo(() => {
    return [...sessions]
      .slice(0, 14)
      .reverse()
      .map((s, idx) => ({
        session: `#${idx + 1}`,
        wpm: s.wpm,
        accuracy: s.accuracy,
        mode: s.modeLabel,
      }));
  }, [sessions]);

  const stageProgressPct =
    stats.totalStages > 0
      ? Math.round((stats.totalCompletedStages / stats.totalStages) * 100)
      : 0;

  return (
    <div className="space-y-10">
      <div className="flex flex-wrap items-end justify-between gap-4 pb-6 border-b border-[#1C5544]">
        <div>
          <h1 className="text-3xl font-semibold text-[#E8EAED] tracking-tight">Dashboard</h1>
          <p className="text-sm text-[#A8C2B9] mt-1">
            Typing speed, accuracy trends, lesson progress, and examination history.
          </p>
        </div>
        <p className="text-xs text-[#8AA99D]">{dbStatus.modeLabel}</p>
      </div>

      {/* Primary KPI row */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-6 pb-8 border-b border-[#1C5544]">
        <div>
          <p className="text-xs text-[#A8C2B9] mb-1">Total typing time</p>
          <p className="text-3xl font-semibold text-[#E8EAED] tabular-nums">
            {formatTotalTime(stats.totalSec)}
          </p>
        </div>
        <div>
          <p className="text-xs text-[#A8C2B9] mb-1">Average WPM</p>
          <p className="text-3xl font-semibold text-[#E8EAED] tabular-nums">
            {stats.avgWpm}
          </p>
        </div>
        <div>
          <p className="text-xs text-[#A8C2B9] mb-1">Best WPM</p>
          <p className="text-3xl font-semibold text-[#5B9BF0] tabular-nums">
            {stats.bestWpm}
          </p>
        </div>
        <div>
          <p className="text-xs text-[#A8C2B9] mb-1">Average accuracy</p>
          <p className="text-3xl font-semibold text-[#E8EAED] tabular-nums">
            {sessions.length > 0 ? `${stats.avgAcc}%` : '—'}
          </p>
        </div>
        <div>
          <p className="text-xs text-[#A8C2B9] mb-1">Completed lessons</p>
          <p className="text-3xl font-semibold text-[#E8EAED] tabular-nums">
            {stats.completedLessons}{' '}
            <span className="text-sm font-normal text-[#8AA99D]">/ {lessons.length}</span>
          </p>
        </div>
      </div>

      {/* Performance Charts */}
      {sessions.length === 0 ? (
        <div className="rounded-xl bg-[#134637] border border-[#225F4D] p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="space-y-1.5 max-w-lg">
            <h2 className="text-lg font-semibold text-[#E8EAED]">
              No practice sessions yet
            </h2>
            <p className="text-sm text-[#A8C2B9] leading-relaxed">
              Complete a typing test, Smart Learn round, or game to see your live WPM and accuracy charts here. Progress currently stays inside this browser until Supabase is connected.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('typing')}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#5B9BF0] text-[#0D1117] text-sm font-semibold hover:bg-[#72ABF5] transition-colors cursor-pointer whitespace-nowrap shrink-0 self-start sm:self-center"
          >
            Start typing
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="rounded-xl bg-[#124436] border border-[#205B49] p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-semibold text-[#E8EAED]">WPM over recent sessions</h2>
              <span className="text-xs text-[#8AA99D] tabular-nums">Last {chartData.length}</span>
            </div>
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData} margin={{ top: 8, right: 8, left: -22, bottom: 0 }}>
                  <CartesianGrid stroke="#205B49" strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="session" stroke="#8AA99D" fontSize={11} tickLine={false} axisLine={false} />
                  <YAxis stroke="#8AA99D" fontSize={11} tickLine={false} axisLine={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#134637',
                      border: '1px solid #296A56',
                      borderRadius: '8px',
                      color: '#F0F2F5',
                      fontSize: '12px',
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="wpm"
                    name="WPM"
                    stroke="#5B9BF0"
                    strokeWidth={2}
                    dot={{ r: 2.5, fill: '#5B9BF0', strokeWidth: 0 }}
                    activeDot={{ r: 4, fill: '#5B9BF0' }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="rounded-xl bg-[#124436] border border-[#205B49] p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-semibold text-[#E8EAED]">Accuracy trend (%)</h2>
              <span className="text-xs text-[#8AA99D] tabular-nums">Last {chartData.length}</span>
            </div>
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData} margin={{ top: 8, right: 8, left: -22, bottom: 0 }}>
                  <CartesianGrid stroke="#205B49" strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="session" stroke="#8AA99D" fontSize={11} tickLine={false} axisLine={false} />
                  <YAxis domain={[0, 100]} stroke="#8AA99D" fontSize={11} tickLine={false} axisLine={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#134637',
                      border: '1px solid #296A56',
                      borderRadius: '8px',
                      color: '#F0F2F5',
                      fontSize: '12px',
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="accuracy"
                    name="Accuracy %"
                    stroke="#9FB8DC"
                    strokeWidth={2}
                    dot={{ r: 2.5, fill: '#9FB8DC', strokeWidth: 0 }}
                    activeDot={{ r: 4, fill: '#9FB8DC' }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {/* Learning Progress */}
      <section className="space-y-3 py-6 border-y border-[#1C5544]">
        <div className="flex items-center justify-between text-sm">
          <h2 className="font-semibold text-[#E8EAED]">Lesson stage progress</h2>
          <span className="text-xs text-[#A8C2B9] tabular-nums">
            {stats.totalCompletedStages} / {stats.totalStages} stages ({stageProgressPct}%)
          </span>
        </div>
        <div className="w-full h-2 rounded-full bg-[#195241] overflow-hidden">
          <div
            className="h-full bg-[#5B9BF0] rounded-full transition-transform duration-300 origin-left"
            style={{ transform: `scaleX(${stageProgressPct / 100})` }}
          />
        </div>
      </section>

      {/* Recent Activity & Exam History side by side */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        <section className="space-y-4">
          <h2 className="text-base font-semibold text-[#E8EAED]">Recent activity</h2>
          {sessions.length === 0 ? (
            <p className="text-sm text-[#A8C2B9] py-4 border-t border-[#1C5544]">
              Recent typing tests, Smart Learn rounds, and games will appear here.
            </p>
          ) : (
            <div className="divide-y divide-[#185040] border-y border-[#1C5544]">
              {sessions.slice(0, 7).map((s) => (
                <div key={s.id} className="py-3 flex items-center justify-between gap-4 text-sm">
                  <div>
                    <p className="text-[#E8EAED]">{s.modeLabel}</p>
                    <p className="text-xs text-[#8AA99D] mt-0.5">
                      {s.language === 'bn' ? 'বাংলা' : 'English'} · {formatDuration(s.durationSec)} ·{' '}
                      {new Date(s.timestamp).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="text-right tabular-nums shrink-0">
                    <p className="font-mono font-medium text-[#5B9BF0]">{s.wpm} WPM</p>
                    <p className="text-xs text-[#A8C2B9]">{s.accuracy}%</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-[#E8EAED]">Exam history</h2>
            <button
              type="button"
              onClick={() => onNavigate('exam')}
              className="text-xs text-[#5B9BF0] hover:underline cursor-pointer"
            >
              Take exam
            </button>
          </div>
          {examResults.length === 0 ? (
            <p className="text-sm text-[#A8C2B9] py-4 border-t border-[#1C5544]">
              Completed BCC-style exams will be listed here with net and gross WPM.
            </p>
          ) : (
            <div className="divide-y divide-[#185040] border-y border-[#1C5544]">
              {examResults.slice(0, 7).map((e) => (
                <div key={e.id} className="py-3 flex items-center justify-between gap-4 text-sm">
                  <div>
                    <p className={`text-[#E8EAED] ${e.language === 'bn' ? 'font-bengali' : ''}`}>
                      {e.examTitle}
                    </p>
                    <p className="text-xs text-[#8AA99D] mt-0.5">
                      {formatDuration(e.elapsedSec)} · {new Date(e.timestamp).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="text-right tabular-nums shrink-0">
                    <p className="font-mono font-medium text-[#E8EAED]">{e.netWpm} Net</p>
                    <p className="text-xs text-[#A8C2B9]">{e.accuracy}%</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
