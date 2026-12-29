import { useCallback, useEffect, useState } from 'react';
import type {
  BlogCategory,
  BlogPost,
  ExamConfig,
  ExamResultRecord,
  LessonItem,
  LessonProgressEntry,
  NavTab,
  TypingPassage,
  TypingSessionRecord,
} from './types';
import { storageService } from './services/storageService';
import { updatePageSEO } from './utils/seo';
import { MainLayout } from './layouts/MainLayout';
import { TypingPage } from './pages/TypingPage';
import { LessonsPage } from './pages/LessonsPage';
import { GamePage } from './pages/GamePage';
import { ExamPage } from './pages/ExamPage';
import { DashboardPage } from './pages/DashboardPage';
import { BlogPage } from './pages/BlogPage';
import { AdminPage } from './pages/AdminPage';

function parseRoute(pathname: string): { tab: NavTab; blogSlug: string | null } {
  const clean = pathname.replace(/\/+$/, '') || '/';
  if (clean.startsWith('/blog/')) {
    return { tab: 'blog', blogSlug: clean.slice('/blog/'.length) };
  }
  if (clean === '/blog') return { tab: 'blog', blogSlug: null };
  if (clean === '/lessons') return { tab: 'lessons', blogSlug: null };
  if (clean === '/game') return { tab: 'game', blogSlug: null };
  if (clean === '/exam') return { tab: 'exam', blogSlug: null };
  if (clean === '/dashboard') return { tab: 'dashboard', blogSlug: null };
  if (clean === '/admin') return { tab: 'admin', blogSlug: null };
  return { tab: 'typing', blogSlug: null };
}

function buildPath(tab: NavTab, blogSlug: string | null = null): string {
  if (tab === 'typing') return '/';
  if (tab === 'blog' && blogSlug) return `/blog/${blogSlug}`;
  return `/${tab}`;
}

export default function App() {
  const initialRoute = parseRoute(window.location.pathname);
  const [activeTab, setActiveTab] = useState<NavTab>(initialRoute.tab);
  const [blogSlug, setBlogSlug] = useState<string | null>(initialRoute.blogSlug);

  // Persisted locally in browser preview storage; ready for future Supabase sync
  const [sessions, setSessions] = useState<TypingSessionRecord[]>(() =>
    storageService.getSessions()
  );
  const [lessonProgress, setLessonProgress] = useState<Record<string, LessonProgressEntry>>(() =>
    storageService.getLessonProgress()
  );
  const [examResults, setExamResults] = useState<ExamResultRecord[]>(() =>
    storageService.getExamResults()
  );
  const [examConfigs, setExamConfigs] = useState<ExamConfig[]>(() =>
    storageService.getExamConfigs()
  );
  const [blogPosts, setBlogPosts] = useState<BlogPost[]>(() => storageService.getBlogPosts());
  const [categories, setCategories] = useState<BlogCategory[]>(() =>
    storageService.getCategories()
  );
  const [lessons, setLessons] = useState<LessonItem[]>(() => storageService.getLessons());
  const [passages, setPassages] = useState<TypingPassage[]>(() => storageService.getPassages());

  const navigate = useCallback((tab: NavTab, nextBlogSlug: string | null = null) => {
    setActiveTab(tab);
    setBlogSlug(nextBlogSlug);
    const targetPath = buildPath(tab, nextBlogSlug);
    try {
      if (window.location.pathname !== targetPath) {
        window.history.pushState({}, '', targetPath);
      }
    } catch {
      // Fallback safely when running in restricted iframe origins
    }
    try {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch {
      // Ignore scroll errors
    }
  }, []);

  useEffect(() => {
    const onPopState = () => {
      const parsed = parseRoute(window.location.pathname);
      setActiveTab(parsed.tab);
      setBlogSlug(parsed.blogSlug);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    if (activeTab === 'blog') return; // BlogPage handles its own SEO metadata
    const titles: Record<Exclude<NavTab, 'blog'>, [string, string]> = {
      typing: [
        'Jtype — Bengali & English Typing Practice Platform',
        'Practice live English and Bengali typing speed tests with zero clutter, Smart Learn, lessons, games, and exams.',
      ],
      lessons: [
        'Lessons & Smart Learn — Jtype',
        'Structured Lesson 1 / পাঠ-১ typing sequence and adaptive Keybr-inspired Smart Learn practice for English and Bengali.',
      ],
      game: [
        'Wordfall Typing Game — Jtype',
        'Sharpen your English and Bengali typing speed and accuracy with Jtype Wordfall across three difficulty levels.',
      ],
      exam: [
        'পরীক্ষা দিন — BCC-Style Typing Exam | Jtype',
        'Timed English and Bengali passage typing examinations with configurable settings and detailed net WPM reports.',
      ],
      dashboard: [
        'Dashboard — Jtype',
        'Track your typing speed, accuracy trends, lesson progress, and examination history.',
      ],
      admin: [
        'Admin Panel — Jtype',
        'Manage blog posts, categories, lesson content, typing passages, and exam settings.',
      ],
    };
    const [title, desc] = titles[activeTab];
    updatePageSEO(title, desc);
  }, [activeTab]);

  const handleRecordSession = useCallback((record: TypingSessionRecord) => {
    setSessions(storageService.addSession(record));
  }, []);

  const handleStageComplete = useCallback(
    (lessonId: string, stageId: string, wpm: number, accuracy: number) => {
      setLessonProgress(storageService.saveLessonStageComplete(lessonId, stageId, wpm, accuracy));
    },
    []
  );

  const handleRecordExamResult = useCallback((result: ExamResultRecord) => {
    setExamResults(storageService.addExamResult(result));
  }, []);

  const handleSavePosts = useCallback((next: BlogPost[]) => {
    setBlogPosts(next);
    storageService.saveBlogPosts(next);
  }, []);

  const handleSaveCategories = useCallback((next: BlogCategory[]) => {
    setCategories(next);
    storageService.saveCategories(next);
  }, []);

  const handleSaveLessons = useCallback((next: LessonItem[]) => {
    setLessons(next);
    storageService.saveLessons(next);
  }, []);

  const handleSaveExams = useCallback((next: ExamConfig[]) => {
    setExamConfigs(next);
    storageService.saveExamConfigs(next);
  }, []);

  const handleSavePassages = useCallback((next: TypingPassage[]) => {
    setPassages(next);
    storageService.savePassages(next);
  }, []);

  return (
    <MainLayout activeTab={activeTab} onNavigate={(tab) => navigate(tab, null)}>
      {activeTab === 'typing' && <TypingPage onRecordSession={handleRecordSession} />}

      {activeTab === 'lessons' && (
        <LessonsPage
          lessons={lessons}
          lessonProgress={lessonProgress}
          onStageComplete={handleStageComplete}
          onRecordSession={handleRecordSession}
          onNavigate={(tab) => navigate(tab, null)}
        />
      )}

      {activeTab === 'game' && <GamePage onRecordSession={handleRecordSession} />}

      {activeTab === 'exam' && (
        <ExamPage
          exams={examConfigs}
          examResults={examResults}
          onRecordExamResult={handleRecordExamResult}
        />
      )}

      {activeTab === 'dashboard' && (
        <DashboardPage
          sessions={sessions}
          examResults={examResults}
          lessons={lessons}
          lessonProgress={lessonProgress}
          onNavigate={(tab) => navigate(tab, null)}
        />
      )}

      {activeTab === 'blog' && (
        <BlogPage
          posts={blogPosts}
          categories={categories}
          selectedSlug={blogSlug}
          onSelectSlug={(slug) => navigate('blog', slug)}
        />
      )}

      {activeTab === 'admin' && (
        <AdminPage
          posts={blogPosts}
          categories={categories}
          lessons={lessons}
          exams={examConfigs}
          passages={passages}
          sessions={sessions}
          examResults={examResults}
          onSavePosts={handleSavePosts}
          onSaveCategories={handleSaveCategories}
          onSaveLessons={handleSaveLessons}
          onSaveExams={handleSaveExams}
          onSavePassages={handleSavePassages}
        />
      )}
    </MainLayout>
  );
}
