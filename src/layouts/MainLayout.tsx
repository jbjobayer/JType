import { useState, type ReactNode } from 'react';
import { Menu, X, ShieldCheck } from 'lucide-react';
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
    <div className="min-h-dvh flex flex-col bg-[#111315] text-[#E8EAED]">
      {/* Clean single-row top navigation */}
      <header className="sticky top-0 z-30 bg-[#111315]/92 backdrop-blur-md border-b border-[#1E2228]">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-6">
          <button
            type="button"
            onClick={() => handleSelect('typing')}
            className="cursor-pointer focus-visible:outline-offset-4"
            aria-label="Jtype Home"
          >
            <JtypeLogo />
          </button>

          {/* Primary desktop nav — 6 exact requested tabs */}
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
                      ? 'text-[#E8EAED]'
                      : 'text-[#8B929E] hover:text-[#E8EAED]'
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute left-0 right-0 -bottom-[21px] h-[2px] bg-[#E5A93C]"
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
              className={`hidden md:inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                activeTab === 'admin'
                  ? 'bg-[#E5A93C] text-[#111315] font-semibold'
                  : 'text-[#A0A7B3] hover:text-[#E8EAED] hover:bg-[#1C2026]'
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              Admin
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-md text-[#C8CDD6] hover:bg-[#1C2026] transition-colors cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile menu drawer */}
        {mobileMenuOpen && (
          <nav
            aria-label="Mobile navigation"
            className="md:hidden border-t border-[#1E2228] bg-[#14171B] px-5 py-4 flex flex-col gap-1"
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
                      ? 'bg-[#20252C] text-[#E5A93C]'
                      : 'text-[#A0A7B3] hover:text-[#E8EAED] hover:bg-[#1B1F25]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
            <div className="pt-2 mt-2 border-t border-[#22272E]">
              <button
                type="button"
                onClick={() => handleSelect('admin')}
                className={`w-full flex items-center gap-2 px-3 py-2.5 rounded-md text-sm font-medium transition-colors cursor-pointer ${
                  activeTab === 'admin'
                    ? 'bg-[#E5A93C] text-[#111315] font-semibold'
                    : 'text-[#A0A7B3] hover:text-[#E8EAED] hover:bg-[#1B1F25]'
                }`}
              >
                <ShieldCheck className="w-4 h-4" />
                Admin Panel
              </button>
            </div>
          </nav>
        )}
      </header>

      {/* Main viewport */}
      <main className="flex-1 w-full max-w-6xl mx-auto px-5 sm:px-8 py-8 sm:py-12">
        {children}
      </main>

      {/* Quiet, clean footer */}
      <footer className="border-t border-[#1C2026] mt-auto">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#6B7280]">
          <div className="flex items-center gap-3">
            <span className="text-[#9AA2AF] font-medium">Jtype</span>
            <span aria-hidden="true">·</span>
            <span>Bengali &amp; English typing practice</span>
          </div>
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={() => handleSelect('lessons')}
              className="hover:text-[#E8EAED] transition-colors cursor-pointer"
            >
              Lessons
            </button>
            <button
              type="button"
              onClick={() => handleSelect('exam')}
              className="font-bengali hover:text-[#E8EAED] transition-colors cursor-pointer"
            >
              পরীক্ষা দিন
            </button>
            <button
              type="button"
              onClick={() => handleSelect('blog')}
              className="hover:text-[#E8EAED] transition-colors cursor-pointer"
            >
              Blog
            </button>
            <a
              href="/sitemap.xml"
              className="hover:text-[#E8EAED] transition-colors"
            >
              Sitemap
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
