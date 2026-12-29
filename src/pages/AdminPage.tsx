import { useState } from 'react';
import { Plus, Trash2, Edit3, ShieldAlert } from 'lucide-react';
import type {
  BlogCategory,
  BlogPost,
  ExamConfig,
  ExamResultRecord,
  LessonItem,
  TypingPassage,
  TypingSessionRecord,
} from '../types';

type AdminSection = 'overview' | 'posts' | 'categories' | 'lessons' | 'exams' | 'passages';

interface AdminPageProps {
  posts: BlogPost[];
  categories: BlogCategory[];
  lessons: LessonItem[];
  exams: ExamConfig[];
  passages: TypingPassage[];
  sessions: TypingSessionRecord[];
  examResults: ExamResultRecord[];
  onSavePosts: (posts: BlogPost[]) => void;
  onSaveCategories: (cats: BlogCategory[]) => void;
  onSaveLessons: (lessons: LessonItem[]) => void;
  onSaveExams: (exams: ExamConfig[]) => void;
  onSavePassages: (passages: TypingPassage[]) => void;
}

export function AdminPage({
  posts,
  categories,
  lessons,
  exams,
  passages,
  sessions,
  examResults,
  onSavePosts,
  onSaveCategories,
  onSaveLessons,
  onSaveExams,
  onSavePassages,
}: AdminPageProps) {
  const [section, setSection] = useState<AdminSection>('overview');
  const [notice, setNotice] = useState<string>('');

  // Blog editor state
  const [editingPostId, setEditingPostId] = useState<string | null>(null);
  const [postTitle, setPostTitle] = useState('');
  const [postSlug, setPostSlug] = useState('');
  const [postCat, setPostCat] = useState<BlogCategory>(categories[0] ?? 'Typing');
  const [postExcerpt, setPostExcerpt] = useState('');
  const [postBody, setPostBody] = useState('');
  const [postStatus, setPostStatus] = useState<'draft' | 'published'>('draft');

  // Category state
  const [newCategory, setNewCategory] = useState('');

  // Lesson stage editor state
  const [lessonId, setLessonId] = useState(lessons[0]?.id ?? '');
  const [stageIdx, setStageIdx] = useState(0);
  const selectedLesson = lessons.find((l) => l.id === lessonId) ?? lessons[0];
  const [stageTextDraft, setStageTextDraft] = useState(
    selectedLesson?.stages[0]?.practiceText ?? ''
  );

  // Passage creator state
  const [newPassageTitle, setNewPassageTitle] = useState('');
  const [newPassageLang, setNewPassageLang] = useState<'en' | 'bn'>('en');
  const [newPassageText, setNewPassageText] = useState('');

  const flash = (msg: string) => {
    setNotice(msg);
    window.setTimeout(() => setNotice(''), 3000);
  };

  const loadPostToEdit = (p: BlogPost) => {
    setEditingPostId(p.id);
    setPostTitle(p.title);
    setPostSlug(p.slug);
    setPostCat(p.category);
    setPostExcerpt(p.excerpt);
    setPostBody(p.content.join('\n\n'));
    setPostStatus(p.status);
  };

  const resetPostForm = () => {
    setEditingPostId(null);
    setPostTitle('');
    setPostSlug('');
    setPostExcerpt('');
    setPostBody('');
    setPostStatus('draft');
  };

  const handleSavePost = () => {
    if (!postTitle.trim()) return;
    const slug =
      postSlug.trim() ||
      postTitle
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');
    const paragraphs = postBody
      .split(/\n{2,}/)
      .map((s) => s.trim())
      .filter(Boolean);

    if (editingPostId) {
      const updated = posts.map((p) =>
        p.id === editingPostId
          ? {
              ...p,
              title: postTitle.trim(),
              slug,
              category: postCat,
              excerpt: postExcerpt.trim() || postTitle.trim(),
              metaDescription: postExcerpt.trim() || postTitle.trim(),
              content: paragraphs.length > 0 ? paragraphs : ['Draft content pending.'],
              status: postStatus,
            }
          : p
      );
      onSavePosts(updated);
      flash('Post updated locally.');
    } else {
      const created: BlogPost = {
        id: `post-${Date.now()}`,
        slug,
        title: postTitle.trim(),
        metaDescription: postExcerpt.trim() || postTitle.trim(),
        excerpt: postExcerpt.trim() || postTitle.trim(),
        content: paragraphs.length > 0 ? paragraphs : ['Draft content pending.'],
        category: postCat,
        author: 'Admin',
        publishedAt: new Date().toISOString().slice(0, 10),
        readTimeMin: Math.max(2, Math.ceil(postBody.split(/\s+/).length / 180)),
        status: postStatus,
        featured: false,
        popular: false,
        views: 0,
        imageAlt: `Editorial cover for ${postTitle.trim()}`,
      };
      onSavePosts([created, ...posts]);
      flash('Post created locally.');
    }
    resetPostForm();
  };

  const handleDeletePost = (id: string) => {
    onSavePosts(posts.filter((p) => p.id !== id));
    flash('Post deleted.');
  };

  const handleSaveLessonStage = () => {
    if (!selectedLesson) return;
    const updatedLessons = lessons.map((l) => {
      if (l.id !== selectedLesson.id) return l;
      const stages = l.stages.map((s, idx) =>
        idx === stageIdx
          ? {
              ...s,
              practiceText: stageTextDraft.trim(),
              contentStatus: stageTextDraft.trim() ? ('supplied' as const) : ('awaiting-book' as const),
            }
          : s
      );
      const hasAny = stages.some((s) => s.practiceText.trim().length > 0);
      return {
        ...l,
        sourceStatus: hasAny ? ('supplied' as const) : ('awaiting-book' as const),
        stages,
      };
    });
    onSaveLessons(updatedLessons);
    flash(`Saved ${selectedLesson.label} stage ${stageIdx + 1} locally.`);
  };

  const navTabs: { id: AdminSection; label: string }[] = [
    { id: 'overview', label: 'Overview' },
    { id: 'posts', label: 'Blog Posts' },
    { id: 'categories', label: 'Categories' },
    { id: 'lessons', label: 'Lesson Content' },
    { id: 'exams', label: 'Exam Settings' },
    { id: 'passages', label: 'Passages' },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4 pb-6 border-b border-[#1C5544]">
        <div>
          <h1 className="text-3xl font-semibold text-[#E8EAED] tracking-tight">Admin Panel</h1>
          <p className="text-sm text-[#A8C2B9] mt-1">
            Manage blog articles, categories, exact book lessons, passages, and exam settings.
          </p>
        </div>
        {notice && (
          <span className="text-xs text-[#9FB8DC] font-medium">{notice}</span>
        )}
      </div>

      {/* Explicit security honesty banner */}
      <div className="rounded-lg bg-[#144939] border border-[#2B6C58] px-4 py-3 flex items-start gap-3 text-xs text-[#BED4CC]">
        <ShieldAlert className="w-4 h-4 text-[#5B9BF0] shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          Preview admin mode: Changes save to this browser&apos;s local storage only. Production deployment requires Supabase authentication and server-side role-based access control (RBAC) — never rely solely on frontend route checks for real security.
        </p>
      </div>

      {/* Section tabs */}
      <div className="flex flex-wrap gap-1.5 border-b border-[#1C5544] pb-3">
        {navTabs.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setSection(t.id)}
            className={`px-3.5 py-1.5 rounded-md text-xs font-medium cursor-pointer transition-colors whitespace-nowrap ${
              section === t.id
                ? 'bg-[#5B9BF0] text-[#0D1117] font-semibold'
                : 'text-[#A8C2B9] hover:text-[#E8EAED] hover:bg-[#144939]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Overview */}
      {section === 'overview' && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="p-5 rounded-xl bg-[#134637] border border-[#1F5C4A]">
            <p className="text-xs text-[#A8C2B9] mb-1">Published posts</p>
            <p className="text-3xl font-semibold text-[#E8EAED] tabular-nums">
              {posts.filter((p) => p.status === 'published').length}
            </p>
          </div>
          <div className="p-5 rounded-xl bg-[#134637] border border-[#1F5C4A]">
            <p className="text-xs text-[#A8C2B9] mb-1">Lesson sets</p>
            <p className="text-3xl font-semibold text-[#E8EAED] tabular-nums">{lessons.length}</p>
          </div>
          <div className="p-5 rounded-xl bg-[#134637] border border-[#1F5C4A]">
            <p className="text-xs text-[#A8C2B9] mb-1">Local typing sessions</p>
            <p className="text-3xl font-semibold text-[#5B9BF0] tabular-nums">{sessions.length}</p>
          </div>
          <div className="p-5 rounded-xl bg-[#134637] border border-[#1F5C4A]">
            <p className="text-xs text-[#A8C2B9] mb-1">Local exam attempts</p>
            <p className="text-3xl font-semibold text-[#E8EAED] tabular-nums">{examResults.length}</p>
          </div>
        </div>
      )}

      {/* Manage Blog Posts */}
      {section === 'posts' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-5 space-y-4">
            <h2 className="text-base font-semibold text-[#E8EAED]">
              {editingPostId ? 'Edit post' : 'Create new post'}
            </h2>
            <div className="space-y-3">
              <input
                type="text"
                placeholder="Article title"
                value={postTitle}
                onChange={(e) => setPostTitle(e.target.value)}
                className="w-full rounded-lg bg-[#0E3B2E] border border-[#296A56] px-3 py-2 text-sm text-[#E8EAED]"
              />
              <input
                type="text"
                placeholder="SEO URL slug (auto if empty)"
                value={postSlug}
                onChange={(e) => setPostSlug(e.target.value)}
                className="w-full rounded-lg bg-[#0E3B2E] border border-[#296A56] px-3 py-2 text-sm text-[#E8EAED] font-mono"
              />
              <div className="grid grid-cols-2 gap-3">
                <select
                  value={postCat}
                  onChange={(e) => setPostCat(e.target.value as BlogCategory)}
                  className="rounded-lg bg-[#0E3B2E] border border-[#296A56] px-3 py-2 text-sm text-[#E8EAED]"
                >
                  {categories.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
                <select
                  value={postStatus}
                  onChange={(e) => setPostStatus(e.target.value as 'draft' | 'published')}
                  className="rounded-lg bg-[#0E3B2E] border border-[#296A56] px-3 py-2 text-sm text-[#E8EAED]"
                >
                  <option value="draft">Draft</option>
                  <option value="published">Published</option>
                </select>
              </div>
              <input
                type="text"
                placeholder="Meta description / excerpt"
                value={postExcerpt}
                onChange={(e) => setPostExcerpt(e.target.value)}
                className="w-full rounded-lg bg-[#0E3B2E] border border-[#296A56] px-3 py-2 text-sm text-[#E8EAED]"
              />
              <textarea
                rows={6}
                placeholder="Article body (separate paragraphs with a blank line)"
                value={postBody}
                onChange={(e) => setPostBody(e.target.value)}
                className="w-full rounded-lg bg-[#0E3B2E] border border-[#296A56] px-3 py-2 text-sm text-[#E8EAED]"
              />
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleSavePost}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#5B9BF0] text-[#0D1117] text-sm font-semibold hover:bg-[#72ABF5] cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  {editingPostId ? 'Update post' : 'Save post'}
                </button>
                {editingPostId && (
                  <button
                    type="button"
                    onClick={resetPostForm}
                    className="px-4 py-2 rounded-lg bg-[#195241] text-sm text-[#BED4CC] cursor-pointer"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 space-y-3">
            <h2 className="text-base font-semibold text-[#E8EAED]">All articles ({posts.length})</h2>
            <div className="divide-y divide-[#1C5544] border-y border-[#1C5544]">
              {posts.map((p) => (
                <div key={p.id} className="py-3.5 flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-[#E8EAED] truncate">{p.title}</p>
                    <p className="text-xs text-[#8AA99D] mt-0.5">
                      {p.category} · {p.status} · {p.publishedAt}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => loadPostToEdit(p)}
                      aria-label={`Edit ${p.title}`}
                      className="p-1.5 rounded text-[#A8C2B9] hover:text-[#E8EAED] hover:bg-[#195241] cursor-pointer"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeletePost(p.id)}
                      aria-label={`Delete ${p.title}`}
                      className="p-1.5 rounded text-[#A8C2B9] hover:text-[#F08080] hover:bg-[#195241] cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Categories */}
      {section === 'categories' && (
        <div className="max-w-xl space-y-5">
          <div className="flex gap-2">
            <input
              type="text"
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value)}
              placeholder="New category name"
              className="flex-1 rounded-lg bg-[#0E3B2E] border border-[#296A56] px-3 py-2 text-sm text-[#E8EAED]"
            />
            <button
              type="button"
              onClick={() => {
                const name = newCategory.trim() as BlogCategory;
                if (!name || categories.includes(name)) return;
                onSaveCategories([...categories, name]);
                setNewCategory('');
                flash('Category added.');
              }}
              className="px-4 py-2 rounded-lg bg-[#5B9BF0] text-[#0D1117] text-sm font-semibold cursor-pointer"
            >
              Add
            </button>
          </div>
          <div className="divide-y divide-[#1C5544] border-y border-[#1C5544]">
            {categories.map((cat) => (
              <div key={cat} className="py-3 flex items-center justify-between text-sm">
                <span className="text-[#E8EAED]">{cat}</span>
                <button
                  type="button"
                  onClick={() => {
                    onSaveCategories(categories.filter((c) => c !== cat));
                    flash('Category removed.');
                  }}
                  className="text-xs text-[#A8C2B9] hover:text-[#F08080] cursor-pointer"
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Lesson Content Editor — allows pasting exact supplied book text */}
      {section === 'lessons' && selectedLesson && (
        <div className="max-w-3xl space-y-5">
          <p className="text-sm text-[#A8C2B9]">
            Paste exact exercises from your supplied English or Bengali typing book to populate each stage without modifying the book sequence.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <select
              value={lessonId}
              onChange={(e) => {
                const nextId = e.target.value;
                setLessonId(nextId);
                setStageIdx(0);
                const found = lessons.find((l) => l.id === nextId);
                setStageTextDraft(found?.stages[0]?.practiceText ?? '');
              }}
              className="rounded-lg bg-[#0E3B2E] border border-[#296A56] px-3 py-2 text-sm text-[#E8EAED]"
            >
              {lessons.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.language.toUpperCase()} · {l.label}
                </option>
              ))}
            </select>

            <select
              value={stageIdx}
              onChange={(e) => {
                const idx = Number(e.target.value);
                setStageIdx(idx);
                setStageTextDraft(selectedLesson.stages[idx]?.practiceText ?? '');
              }}
              className="rounded-lg bg-[#0E3B2E] border border-[#296A56] px-3 py-2 text-sm text-[#E8EAED]"
            >
              {selectedLesson.stages.map((s, idx) => (
                <option key={s.id} value={idx}>
                  {s.title}
                </option>
              ))}
            </select>
          </div>

          <textarea
            rows={5}
            value={stageTextDraft}
            onChange={(e) => setStageTextDraft(e.target.value)}
            placeholder={
              selectedLesson.language === 'bn'
                ? 'মূল বইয়ের অনুশীলন টেক্সট এখানে লিখুন বা পেস্ট করুন...'
                : 'Paste exact book exercise text here...'
            }
            className={`w-full rounded-lg bg-[#0E3B2E] border border-[#296A56] px-4 py-3 text-sm text-[#E8EAED] ${
              selectedLesson.language === 'bn' ? 'font-bengali' : 'font-mono'
            }`}
          />

          <button
            type="button"
            onClick={handleSaveLessonStage}
            className="px-5 py-2.5 rounded-lg bg-[#5B9BF0] text-[#0D1117] text-sm font-semibold hover:bg-[#72ABF5] cursor-pointer"
          >
            Save stage text
          </button>
        </div>
      )}

      {/* Exam Settings */}
      {section === 'exams' && (
        <div className="space-y-6">
          {exams.map((exam) => (
            <div
              key={exam.id}
              className="rounded-xl bg-[#134637] border border-[#225F4D] p-5 space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className={`text-sm font-semibold text-[#E8EAED] ${exam.language === 'bn' ? 'font-bengali' : ''}`}>
                  {exam.title}
                </h3>
                <span className="text-xs text-[#8AA99D]">{exam.language.toUpperCase()}</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <label className="space-y-1">
                  <span className="text-[#A8C2B9] block">Duration (minutes)</span>
                  <input
                    type="number"
                    min={1}
                    max={30}
                    value={exam.durationMinutes}
                    onChange={(e) => {
                      const val = Math.max(1, Number(e.target.value) || 1);
                      onSaveExams(
                        exams.map((ex) => (ex.id === exam.id ? { ...ex, durationMinutes: val } : ex))
                      );
                    }}
                    className="w-full rounded-md bg-[#0E3B2E] border border-[#296A56] px-3 py-2 text-sm text-[#E8EAED]"
                  />
                </label>
                <label className="space-y-1">
                  <span className="text-[#A8C2B9] block">Error penalty chars</span>
                  <input
                    type="number"
                    min={0}
                    max={15}
                    value={exam.errorPenaltyChars}
                    onChange={(e) => {
                      const val = Math.max(0, Number(e.target.value) || 0);
                      onSaveExams(
                        exams.map((ex) => (ex.id === exam.id ? { ...ex, errorPenaltyChars: val } : ex))
                      );
                    }}
                    className="w-full rounded-md bg-[#0E3B2E] border border-[#296A56] px-3 py-2 text-sm text-[#E8EAED]"
                  />
                </label>
              </div>
              <textarea
                rows={3}
                value={exam.passage}
                onChange={(e) => {
                  onSaveExams(
                    exams.map((ex) => (ex.id === exam.id ? { ...ex, passage: e.target.value } : ex))
                  );
                }}
                className={`w-full rounded-md bg-[#0E3B2E] border border-[#296A56] px-3 py-2 text-sm text-[#E8EAED] ${
                  exam.language === 'bn' ? 'font-bengali' : ''
                }`}
              />
            </div>
          ))}
        </div>
      )}

      {/* Passages */}
      {section === 'passages' && (
        <div className="space-y-6 max-w-3xl">
          <div className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                type="text"
                placeholder="Passage title"
                value={newPassageTitle}
                onChange={(e) => setNewPassageTitle(e.target.value)}
                className="sm:col-span-2 rounded-lg bg-[#0E3B2E] border border-[#296A56] px-3 py-2 text-sm text-[#E8EAED]"
              />
              <select
                value={newPassageLang}
                onChange={(e) => setNewPassageLang(e.target.value as 'en' | 'bn')}
                className="rounded-lg bg-[#0E3B2E] border border-[#296A56] px-3 py-2 text-sm text-[#E8EAED]"
              >
                <option value="en">English</option>
                <option value="bn">Bengali</option>
              </select>
            </div>
            <textarea
              rows={3}
              placeholder="Passage text"
              value={newPassageText}
              onChange={(e) => setNewPassageText(e.target.value)}
              className="w-full rounded-lg bg-[#0E3B2E] border border-[#296A56] px-3 py-2 text-sm text-[#E8EAED]"
            />
            <button
              type="button"
              onClick={() => {
                if (!newPassageTitle.trim() || !newPassageText.trim()) return;
                onSavePassages([
                  {
                    id: `p-${Date.now()}`,
                    title: newPassageTitle.trim(),
                    language: newPassageLang,
                    text: newPassageText.trim(),
                    sourceNote: 'Added in Admin',
                  },
                  ...passages,
                ]);
                setNewPassageTitle('');
                setNewPassageText('');
                flash('Passage saved locally.');
              }}
              className="px-4 py-2 rounded-lg bg-[#5B9BF0] text-[#0D1117] text-sm font-semibold cursor-pointer"
            >
              Add passage
            </button>
          </div>

          <div className="divide-y divide-[#1C5544] border-y border-[#1C5544]">
            {passages.map((p) => (
              <div key={p.id} className="py-4 flex items-start justify-between gap-4">
                <div>
                  <p className="text-sm font-medium text-[#E8EAED]">
                    {p.title}{' '}
                    <span className="text-xs text-[#8AA99D]">· {p.language.toUpperCase()}</span>
                  </p>
                  <p className={`text-xs text-[#A8C2B9] mt-1 line-clamp-2 ${p.language === 'bn' ? 'font-bengali' : ''}`}>
                    {p.text}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onSavePassages(passages.filter((x) => x.id !== p.id));
                    flash('Passage removed.');
                  }}
                  className="text-xs text-[#A8C2B9] hover:text-[#F08080] cursor-pointer shrink-0"
                >
                  Delete
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
