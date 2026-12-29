import { useState, type ReactNode } from 'react';
import { Menu, X } from 'lucide-react';
import type { NavTab } from '../types';
import { JtypeLogo } from '../components/JtypeLogo';

interface MainLayoutProps {
  activeTab: NavTab;
  onNavigate: (tab: NavTab) => void;
  children: ReactNode;
}

const NAV_ITEMS: { id: NavTab; label: string; isBn?: boolean }[] = [
  { id: 'typing', label: 'Typing' },
  { id: 'lessons', label: 'Lessons' },
  { id: 'game', label: 'Game' },
  { id: 'exam', label: 'পরীক্ষা দিন', isBn: true },
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'blog', label: 'Blog' },
];

export function MainLayout({ activeTab, onNavigate, children }: MainLayoutProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleSelect = (tab: NavTab) => {
    onNavigate(tab);
    setMobileMenuOpen(false);
  };

  return (
    <div className="min-h-dvh flex flex-col bg-[#101215] text-[#F0F2F5]">
      {/* Restrained single-row navigation */}
      <header className="sticky top-0 z-30 bg-[#101215]/95 border-b border-[#1D2128]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 h-14 sm:h-16 flex items-center justify-between gap-6">
          <button
            type="button"
            onClick={() => handleSelect('typing')}
            className="cursor-pointer focus-visible:outline-offset-4"
            aria-label="Jtype Home"
          >
            <JtypeLogo />
          </button>

          <nav
            aria-label="Primary"
            className="hidden md:flex items-center gap-7 text-sm font-medium"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelect(item.id)}
                  className={`relative py-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    item.isBn ? 'font-bengali text-[15px]' : ''
                  } ${
                    isActive
                      ? 'text-[#F0F2F5]'
                      : 'text-[#8A929E] hover:text-[#F0F2F5]'
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute left-0 right-0 -bottom-[20px] h-[2px] bg-[#5B9BF0]"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => handleSelect('admin')}
              className={`hidden md:inline-flex items-center px-3 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                activeTab === 'admin'
                  ? 'bg-[#5B9BF0] text-[#0D1117] font-semibold'
                  : 'text-[#8A929E] hover:text-[#F0F2F5] hover:bg-[#1B1F25]'
              }`}
            >
              Admin
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-md text-[#C9CFD8] hover:bg-[#1B1F25] transition-colors cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile navigation drawer */}
        {mobileMenuOpen && (
          <nav
            aria-label="Mobile navigation"
            className="md:hidden border-t border-[#1D2128] bg-[#14171B] px-4 py-3 flex flex-col gap-0.5"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelect(item.id)}
                  className={`w-full text-left px-3 py-2.5 rounded-md text-sm font-medium transition-colors cursor-pointer ${
                    item.isBn ? 'font-bengali text-[15px]' : ''
                  } ${
                    isActive
                      ? 'bg-[#1D2229] text-[#5B9BF0]'
                      : 'text-[#9AA2AE] hover:text-[#F0F2F5] hover:bg-[#191D23]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
            <div className="pt-2 mt-2 border-t border-[#22272F]">
              <button
                type="button"
                onClick={() => handleSelect('admin')}
                className={`w-full text-left px-3 py-2.5 rounded-md text-sm font-medium transition-colors cursor-pointer ${
                  activeTab === 'admin'
                    ? 'bg-[#5B9BF0] text-[#0D1117] font-semibold'
                    : 'text-[#9AA2AE] hover:text-[#F0F2F5] hover:bg-[#191D23]'
                }`}
              >
                Admin
              </button>
            </div>
          </nav>
        )}
      </header>

      {/* Main viewport with balanced, tight spacing */}
      <main className="flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-9">
        {children}
      </main>

      {/* Minimal footer */}
      <footer className="border-t border-[#1A1E24] mt-auto">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-2.5 text-xs text-[#6B7380]">
          <div className="flex items-center gap-2.5">
            <span className="text-[#9AA2AE] font-medium">Jtype</span>
            <span aria-hidden="true">·</span>
            <span>Bengali &amp; English typing practice</span>
          </div>
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={() => handleSelect('lessons')}
              className="hover:text-[#F0F2F5] transition-colors cursor-pointer"
            >
              Lessons
            </button>
            <button
              type="button"
              onClick={() => handleSelect('exam')}
              className="font-bengali hover:text-[#F0F2F5] transition-colors cursor-pointer"
            >
              পরীক্ষা দিন
            </button>
            <button
              type="button"
              onClick={() => handleSelect('blog')}
              className="hover:text-[#F0F2F5] transition-colors cursor-pointer"
            >
              Blog
            </button>
            <a
              href="/sitemap.xml"
              className="hover:text-[#F0F2F5] transition-colors"
            >
              Sitemap
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
