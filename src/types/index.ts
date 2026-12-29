export type Language = 'en' | 'bn';

export type BengaliLayout = 'unicode' | 'bijoy';

export type TestMode = 'time' | 'words';

export type NavTab =
  | 'typing'
  | 'lessons'
  | 'game'
  | 'exam'
  | 'dashboard'
  | 'blog'
  | 'admin';

export interface KeyStats {
  attempts: number;
  errors: number;
  totalTimeMs: number;
}

export interface TypingSessionRecord {
  id: string;
  timestamp: string;
  source: 'typing' | 'lesson' | 'smart-learn' | 'game';
  language: Language;
  modeLabel: string;
  wpm: number;
  grossWpm: number;
  cpm: number;
  accuracy: number;
  correctChars: number;
  incorrectChars: number;
  durationSec: number;
}

export type LessonStageType =
  | 'finger'
  | 'character'
  | 'word'
  | 'word-group'
  | 'sentence'
  | 'final-test';

export interface LessonStage {
  id: string;
  type: LessonStageType;
  title: string;
  description: string;
  targetKeys?: string[];
  /** Empty or null when awaiting user-supplied book text */
  practiceText: string;
  /** Clearly indicates whether content came from supplied book or is awaiting input */
  contentStatus: 'supplied' | 'awaiting-book' | 'sample-preview';
}

export interface LessonItem {
  id: string;
  language: Language;
  order: number;
  label: string;
  title: string;
  subtitle: string;
  layoutNote: string;
  sourceStatus: 'awaiting-book' | 'supplied';
  stages: LessonStage[];
}

export interface LessonProgressEntry {
  lessonId: string;
  completedStageIds: string[];
  bestWpm: number;
  bestAccuracy: number;
  lastPracticedAt: string;
}

export interface SmartLearnState {
  language: Language;
  unlockedCount: number;
  keyStats: Record<string, KeyStats>;
  completedRounds: number;
  lastWpm: number;
  lastAccuracy: number;
}

export interface ExamConfig {
  id: string;
  language: Language;
  title: string;
  description: string;
  durationMinutes: number;
  passage: string;
  /** Configurable weights — NOT official BCC rules unless verified */
  errorPenaltyChars: number;
  optionalPassWpm: number | null;
  optionalPassAccuracy: number | null;
  isSampleConfig: boolean;
}

export interface ExamResultRecord {
  id: string;
  examId: string;
  examTitle: string;
  language: Language;
  timestamp: string;
  totalTimeSec: number;
  elapsedSec: number;
  grossWpm: number;
  netWpm: number;
  cpm: number;
  accuracy: number;
  correctChars: number;
  incorrectChars: number;
  omittedChars: number;
  omittedWords: number;
  typedWords: number;
  totalWords: number;
  statusLabel: string;
}

export type BlogCategory =
  | 'Computer Basics'
  | 'Windows'
  | 'Microsoft Office'
  | 'Typing'
  | 'Keyboard'
  | 'Internet'
  | 'Software'
  | 'Troubleshooting'
  | 'AI Tools';

export interface BlogPost {
  id: string;
  slug: string;
  title: string;
  metaDescription: string;
  excerpt: string;
  content: string[];
  category: BlogCategory;
  author: string;
  publishedAt: string;
  readTimeMin: number;
  status: 'published' | 'draft';
  featured: boolean;
  popular: boolean;
  views: number;
  coverImage?: string;
  imageAlt: string;
}

export interface TypingPassage {
  id: string;
  language: Language;
  title: string;
  text: string;
  sourceNote: string;
}
