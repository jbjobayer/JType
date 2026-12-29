import type {
  BlogCategory,
  BlogPost,
  ExamConfig,
  ExamResultRecord,
  LessonItem,
  LessonProgressEntry,
  SmartLearnState,
  TypingPassage,
  TypingSessionRecord,
} from '../types';
import { INITIAL_BLOG_POSTS, INITIAL_CATEGORIES } from '../data/blogData';
import { INITIAL_EXAM_CONFIGS } from '../data/examData';
import { INITIAL_LESSONS } from '../data/lessonsData';
import { INITIAL_PASSAGES } from '../data/wordBanks';

/**
 * Local browser preview storage service.
 * IMPORTANT: Data stored here lives only in the current browser's localStorage.
 * It is NOT permanently saved to a cloud database until Supabase is connected.
 */

const KEYS = {
  sessions: 'jtype_v1_sessions',
  lessonProgress: 'jtype_v1_lesson_progress',
  smartLearnEn: 'jtype_v1_smart_en',
  smartLearnBn: 'jtype_v1_smart_bn',
  examResults: 'jtype_v1_exam_results',
  examConfigs: 'jtype_v1_exam_configs',
  blogPosts: 'jtype_v1_blog_posts',
  blogCategories: 'jtype_v1_blog_categories',
  lessons: 'jtype_v1_lessons',
  passages: 'jtype_v1_passages',
} as const;

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore quota/storage errors in private browsing modes
  }
}

export const defaultSmartLearn = (language: 'en' | 'bn'): SmartLearnState => ({
  language,
  unlockedCount: 6,
  keyStats: {},
  completedRounds: 0,
  lastWpm: 0,
  lastAccuracy: 100,
});

export const storageService = {
  getSessions(): TypingSessionRecord[] {
    return readJson<TypingSessionRecord[]>(KEYS.sessions, []);
  },
  addSession(record: TypingSessionRecord): TypingSessionRecord[] {
    const next = [record, ...this.getSessions()].slice(0, 120);
    writeJson(KEYS.sessions, next);
    return next;
  },

  getLessonProgress(): Record<string, LessonProgressEntry> {
    return readJson<Record<string, LessonProgressEntry>>(KEYS.lessonProgress, {});
  },
  saveLessonStageComplete(
    lessonId: string,
    stageId: string,
    wpm: number,
    accuracy: number
  ): Record<string, LessonProgressEntry> {
    const all = this.getLessonProgress();
    const existing = all[lessonId] ?? {
      lessonId,
      completedStageIds: [],
      bestWpm: 0,
      bestAccuracy: 0,
      lastPracticedAt: new Date().toISOString(),
    };
    const stageSet = new Set(existing.completedStageIds);
    stageSet.add(stageId);
    all[lessonId] = {
      ...existing,
      completedStageIds: Array.from(stageSet),
      bestWpm: Math.max(existing.bestWpm, wpm),
      bestAccuracy: Math.max(existing.bestAccuracy, accuracy),
      lastPracticedAt: new Date().toISOString(),
    };
    writeJson(KEYS.lessonProgress, all);
    return all;
  },

  getSmartLearn(language: 'en' | 'bn'): SmartLearnState {
    return readJson<SmartLearnState>(
      language === 'en' ? KEYS.smartLearnEn : KEYS.smartLearnBn,
      defaultSmartLearn(language)
    );
  },
  saveSmartLearn(state: SmartLearnState): void {
    writeJson(state.language === 'en' ? KEYS.smartLearnEn : KEYS.smartLearnBn, state);
  },

  getExamResults(): ExamResultRecord[] {
    return readJson<ExamResultRecord[]>(KEYS.examResults, []);
  },
  addExamResult(result: ExamResultRecord): ExamResultRecord[] {
    const next = [result, ...this.getExamResults()].slice(0, 50);
    writeJson(KEYS.examResults, next);
    return next;
  },

  getExamConfigs(): ExamConfig[] {
    return readJson<ExamConfig[]>(KEYS.examConfigs, INITIAL_EXAM_CONFIGS);
  },
  saveExamConfigs(configs: ExamConfig[]): void {
    writeJson(KEYS.examConfigs, configs);
  },

  getBlogPosts(): BlogPost[] {
    return readJson<BlogPost[]>(KEYS.blogPosts, INITIAL_BLOG_POSTS);
  },
  saveBlogPosts(posts: BlogPost[]): void {
    writeJson(KEYS.blogPosts, posts);
  },

  getCategories(): BlogCategory[] {
    return readJson<BlogCategory[]>(KEYS.blogCategories, INITIAL_CATEGORIES);
  },
  saveCategories(categories: BlogCategory[]): void {
    writeJson(KEYS.blogCategories, categories);
  },

  getLessons(): LessonItem[] {
    return readJson<LessonItem[]>(KEYS.lessons, INITIAL_LESSONS);
  },
  saveLessons(lessons: LessonItem[]): void {
    writeJson(KEYS.lessons, lessons);
  },

  getPassages(): TypingPassage[] {
    return readJson<TypingPassage[]>(KEYS.passages, INITIAL_PASSAGES);
  },
  savePassages(passages: TypingPassage[]): void {
    writeJson(KEYS.passages, passages);
  },

  resetAllLocalData(): void {
    Object.values(KEYS).forEach((k) => window.localStorage.removeItem(k));
  },
};
