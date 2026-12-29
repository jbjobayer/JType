import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Search, BookOpen } from 'lucide-react';
import type { BlogCategory, BlogPost } from '../types';
import { updatePageSEO } from '../utils/seo';

interface BlogPageProps {
  posts: BlogPost[];
  categories: BlogCategory[];
  selectedSlug: string | null;
  onSelectSlug: (slug: string | null) => void;
}

function ArticleImage({ post, aspectClass }: { post: BlogPost; aspectClass: string }) {
  const [failed, setFailed] = useState(false);

  if (!post.coverImage || failed) {
    return (
      <div
        className={`w-full ${aspectClass} rounded-lg bg-[#181C21] border border-[#242A32] flex flex-col justify-between p-5`}
      >
        <BookOpen className="w-5 h-5 text-[#5B9BF0]/75" />
        <p className="text-sm font-medium text-[#C8CDD6] line-clamp-2">{post.category}</p>
      </div>
    );
  }

  return (
    <div className={`w-full ${aspectClass} rounded-lg overflow-hidden bg-[#181B1F]`}>
      <img
        src={post.coverImage}
        alt={post.imageAlt}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
      />
    </div>
  );
}

export function BlogPage({ posts, categories, selectedSlug, onSelectSlug }: BlogPageProps) {
  const [activeCategory, setActiveCategory] = useState<'All' | BlogCategory>('All');
  const [sortMode, setSortMode] = useState<'latest' | 'popular'>('latest');
  const [searchQuery, setSearchQuery] = useState('');

  const publishedPosts = useMemo(
    () => posts.filter((p) => p.status === 'published'),
    [posts]
  );

  const activePost = useMemo(
    () => (selectedSlug ? publishedPosts.find((p) => p.slug === selectedSlug) ?? null : null),
    [publishedPosts, selectedSlug]
  );

  useEffect(() => {
    if (activePost) {
      updatePageSEO(`${activePost.title} — Jtype Blog`, activePost.metaDescription, activePost);
    } else {
      updatePageSEO(
        'Blog — Jtype Computer, Keyboard & Typing Guides',
        'Practical guides on touch typing, keyboards, Windows, Microsoft Office, troubleshooting, and everyday technology.'
      );
    }
  }, [activePost]);

  const featuredPost = publishedPosts.find((p) => p.featured) ?? publishedPosts[0] ?? null;

  const filteredPosts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = publishedPosts.filter((p) => {
      if (activeCategory !== 'All' && p.category !== activeCategory) return false;
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.excerpt.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
      );
    });
    return sortMode === 'popular'
      ? [...list].sort((a, b) => b.views - a.views)
      : [...list].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
  }, [publishedPosts, activeCategory, searchQuery, sortMode]);

  // Article Detail View
  if (activePost) {
    const related = publishedPosts
      .filter((p) => p.id !== activePost.id)
      .sort((a, b) => (a.category === activePost.category ? -1 : b.category === activePost.category ? 1 : 0))
      .slice(0, 3);

    return (
      <article className="max-w-3xl mx-auto space-y-8">
        <button
          type="button"
          onClick={() => onSelectSlug(null)}
          className="inline-flex items-center gap-1.5 text-sm text-[#8B929E] hover:text-[#E8EAED] transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Blog
        </button>

        <header className="space-y-4">
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#8B929E]">
            <span className="text-[#5B9BF0]">{activePost.category}</span>
            <span aria-hidden="true">·</span>
            <span>{activePost.publishedAt}</span>
            <span aria-hidden="true">·</span>
            <span>{activePost.readTimeMin} min read</span>
            <span aria-hidden="true">·</span>
            <span>{activePost.author}</span>
          </div>

          <h1 className="text-3xl sm:text-4xl font-semibold text-[#E8EAED] leading-[1.2] tracking-tight">
            {activePost.title}
          </h1>

          <p className="text-lg text-[#A0A7B3] leading-relaxed">{activePost.excerpt}</p>
        </header>

        {activePost.coverImage && (
          <ArticleImage post={activePost} aspectClass="aspect-[16/9]" />
        )}

        <div className="space-y-5 text-[1.0625rem] leading-[1.8] text-[#D1D5DC]">
          {activePost.content.map((para, idx) => (
            <p key={idx}>{para}</p>
          ))}
        </div>

        {/* Non-intrusive future AdSense slot — strictly in Blog only, never in Typing/Exam */}
        <div
          aria-label="Reserved future advertising slot"
          className="py-5 px-4 border-y border-[#1E2228] text-center text-xs text-[#5D6470]"
        >
          Future Blog Ad Placement (No ads ever shown in Typing or Exam views)
        </div>

        {/* Related Articles */}
        <section className="space-y-5 pt-4">
          <h2 className="text-lg font-semibold text-[#E8EAED]">Related articles</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            {related.map((post) => (
              <button
                key={post.id}
                type="button"
                onClick={() => {
                  onSelectSlug(post.slug);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="group text-left space-y-2 cursor-pointer"
              >
                <p className="text-xs text-[#8B929E]">
                  {post.category} · {post.readTimeMin} min
                </p>
                <h3 className="text-sm font-semibold text-[#E8EAED] group-hover:text-[#5B9BF0] transition-colors leading-snug">
                  {post.title}
                </h3>
              </button>
            ))}
          </div>
        </section>
      </article>
    );
  }

  return (
    <div className="space-y-10">
      {/* Blog header & Search */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 pb-6 border-b border-[#1E2228]">
        <div>
          <h1 className="text-3xl font-semibold text-[#E8EAED] tracking-tight">Blog</h1>
          <p className="text-sm text-[#8B929E] mt-1">
            Computer basics, typing craft, keyboards, Windows, Office, and everyday tech guides.
          </p>
        </div>

        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-[#6B7280] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search articles..."
            aria-label="Search blog articles"
            className="w-full rounded-lg bg-[#181B1F] border border-[#252A32] pl-9 pr-3 py-2 text-sm text-[#E8EAED] placeholder:text-[#5D6470] focus:border-[#5B9BF0] outline-none"
          />
        </div>
      </div>

      {/* Featured Story */}
      {featuredPost && activeCategory === 'All' && !searchQuery.trim() && (
        <button
          type="button"
          onClick={() => onSelectSlug(featuredPost.slug)}
          className="group w-full grid grid-cols-1 lg:grid-cols-12 gap-7 items-center text-left pb-10 border-b border-[#1E2228] cursor-pointer"
        >
          <div className="lg:col-span-7">
            <ArticleImage post={featuredPost} aspectClass="aspect-[16/9]" />
          </div>
          <div className="lg:col-span-5 space-y-3">
            <p className="text-xs text-[#8B929E]">
              Featured · {featuredPost.category} · {featuredPost.readTimeMin} min read
            </p>
            <h2 className="text-2xl sm:text-3xl font-semibold text-[#E8EAED] group-hover:text-[#5B9BF0] transition-colors leading-tight tracking-tight">
              {featuredPost.title}
            </h2>
            <p className="text-sm text-[#9AA2AF] leading-relaxed">{featuredPost.excerpt}</p>
            <p className="text-xs text-[#6B7280] pt-1">
              {featuredPost.publishedAt} · {featuredPost.author}
            </p>
          </div>
        </button>
      )}

      {/* Categories & Sort bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-1.5">
          {(['All', ...categories] as const).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setActiveCategory(cat)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                activeCategory === cat
                  ? 'bg-[#252A32] text-[#5B9BF0]'
                  : 'text-[#8B929E] hover:text-[#E8EAED] hover:bg-[#171A1E]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1 bg-[#181B1F] p-1 rounded-lg border border-[#242930] self-start sm:self-center shrink-0">
          <button
            type="button"
            onClick={() => setSortMode('latest')}
            className={`px-3 py-1 rounded-md text-xs font-medium cursor-pointer transition-colors ${
              sortMode === 'latest' ? 'bg-[#262B33] text-[#E8EAED]' : 'text-[#8B929E]'
            }`}
          >
            Latest
          </button>
          <button
            type="button"
            onClick={() => setSortMode('popular')}
            className={`px-3 py-1 rounded-md text-xs font-medium cursor-pointer transition-colors ${
              sortMode === 'popular' ? 'bg-[#262B33] text-[#E8EAED]' : 'text-[#8B929E]'
            }`}
          >
            Popular
          </button>
        </div>
      </div>

      {/* Article Grid */}
      {filteredPosts.length === 0 ? (
        <p className="text-sm text-[#8B929E] py-10 text-center border-y border-[#1E2228]">
          No articles match your search or selected category.
        </p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-7 gap-y-10">
          {filteredPosts.map((post) => (
            <button
              key={post.id}
              type="button"
              onClick={() => onSelectSlug(post.slug)}
              className="group text-left space-y-3 cursor-pointer flex flex-col"
            >
              <ArticleImage post={post} aspectClass="aspect-[4/3]" />
              <div className="space-y-1.5">
                <p className="text-xs text-[#8B929E]">
                  {post.category} · {post.publishedAt} · {post.readTimeMin} min
                </p>
                <h3 className="text-base font-semibold text-[#E8EAED] group-hover:text-[#5B9BF0] transition-colors leading-snug">
                  {post.title}
                </h3>
                <p className="text-sm text-[#8B929E] line-clamp-2 leading-relaxed">
                  {post.excerpt}
                </p>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
