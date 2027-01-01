// src/components/Navbar.jsx
'use client';

import { useTheme } from 'next-themes';
import { useSyncExternalStore, useState, useEffect } from 'react';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { getAllLessons } from '@/config/navigation';
import { useProgress } from '@/hooks/useProgress';

const emptySubscribe = () => () => {};

export default function Navbar() {
  const { theme, setTheme } = useTheme();
  const mounted = useSyncExternalStore(emptySubscribe, () => true, () => false);
  const pathname = usePathname();
  const { completedLessons } = useProgress();
  const [user, setUser] = useState(null);

  useEffect(() => {
    let active = true;
    const fetchMe = async () => {
      try {
        const res = await fetch('/api/auth/me');
        const data = await res.json();
        if (active) setUser(data.user || null);
      } catch {
        // ignore
      }
    };
    fetchMe();
    window.addEventListener('auth-changed', fetchMe);
    return () => {
      active = false;
      window.removeEventListener('auth-changed', fetchMe);
    };
  }, []);

  const totalLessons = getAllLessons().length;
  const completedCount = completedLessons.length;
  const progressPct = totalLessons > 0 ? Math.round((completedCount / totalLessons) * 100) : 0;

  const handleOpenSearch = () => {
    window.dispatchEvent(new Event('otvori-pretragu'));
  };

  const handleToggleSidebar = () => {
    window.dispatchEvent(new Event('toggle-sidebar'));
  };

  const getPageLabel = () => {
    if (pathname === '/') return 'Početna';
    if (pathname === '/vezbaonica') return 'Laboratorija koda';
    if (pathname === '/podsetnik') return 'Brzi podsetnik';
    if (pathname === '/testovi') return 'Školski testovi';
    if (pathname === '/moj-profil') return 'Moj profil';
    if (pathname === '/profesor') return 'Profesorski panel';
    if (pathname === '/prijava') return 'Prijava';
    const lesson = getAllLessons().find((l) => l.path === pathname);
    return lesson ? lesson.title : 'Lekcija';
  };

  return (
    <header className="w-full h-16 border-b border-slate-200/80 dark:border-zinc-800/80 flex items-center justify-between gap-3 px-4 sm:px-6 sticky top-0 bg-white/80 dark:bg-zinc-950/80 backdrop-blur-xl z-40">
      {/* LEFT: Sidebar toggle + current location */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          onClick={handleToggleSidebar}
          aria-label="Otvori ili zatvori meni"
          className="p-2 text-slate-500 hover:text-slate-900 dark:text-zinc-400 dark:hover:text-white rounded-lg transition-colors hover:bg-slate-100 dark:hover:bg-zinc-800/80 cursor-pointer shrink-0"
          title="Otvori/Zatvori meni"
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>

        <div className="hidden sm:flex items-center gap-2 text-sm min-w-0">
          <Link href="/" className="text-slate-400 dark:text-zinc-500 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors font-medium">
            IT Škola
          </Link>
          <span className="text-slate-300 dark:text-zinc-700">/</span>
          <span className="font-semibold text-slate-800 dark:text-zinc-100 truncate">
            {getPageLabel()}
          </span>
        </div>
      </div>

      {/* CENTER/RIGHT: Visible Search Bar + Progress Pill + Theme Toggle */}
      <div className="flex items-center gap-2 sm:gap-3">
        {/* Search Trigger Button */}
        <button
          onClick={handleOpenSearch}
          className="flex items-center gap-2.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-900 hover:border-indigo-400 dark:hover:border-indigo-500/60 text-slate-500 dark:text-zinc-400 text-xs sm:text-sm transition-all cursor-pointer"
          title="Pretraga (Ctrl+K)"
        >
          <svg className="w-4 h-4 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <span className="hidden md:inline text-slate-400 dark:text-zinc-500">Pretraži lekcije...</span>
          <kbd className="hidden sm:inline-flex items-center px-1.5 py-0.5 text-[10px] font-mono font-semibold text-slate-500 dark:text-zinc-400 bg-white dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 rounded">
            Ctrl K
          </kbd>
        </button>

        {/* Live Progress Badge */}
        <Link
          href="/"
          className="hidden lg:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-indigo-50 dark:bg-indigo-950/50 border border-indigo-200/70 dark:border-indigo-800/60 text-xs font-semibold text-indigo-700 dark:text-indigo-300 hover:bg-indigo-100 dark:hover:bg-indigo-950 transition-colors"
          title="Ukupan napredak"
        >
          <span className="w-2 h-2 rounded-full bg-indigo-500" />
          <span>{completedCount}/{totalLessons}</span>
          <span className="text-indigo-400 dark:text-indigo-500">({progressPct}%)</span>
        </Link>

        {/* Auth / Profile / Teacher Links */}
        {user ? (
          <div className="flex items-center gap-2">
            {user.role === 'teacher' && (
              <Link
                href="/profesor"
                className="px-3 py-1.5 rounded-lg bg-amber-100 dark:bg-amber-500/15 border border-amber-300 dark:border-amber-500/40 text-xs font-bold text-amber-800 dark:text-amber-300 hover:bg-amber-200/70 transition-colors"
              >
                Profesor
              </Link>
            )}
            <Link
              href="/moj-profil"
              className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-zinc-800 hover:bg-indigo-600 hover:text-white text-xs font-bold text-slate-700 dark:text-zinc-200 transition-colors max-w-[130px] truncate"
              title={user.full_name}
            >
              {user.full_name.split(' ')[0]}
            </Link>
          </div>
        ) : (
          <Link
            href="/prijava"
            className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition-colors"
          >
            Prijava
          </Link>
        )}

        {/* Theme Toggle */}
        {mounted && (
          <button
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            aria-label="Promeni svetlu ili tamnu temu"
            className="p-2 text-slate-500 hover:text-indigo-600 dark:text-zinc-400 dark:hover:text-indigo-400 rounded-lg hover:bg-slate-100 dark:hover:bg-zinc-800/80 transition-colors cursor-pointer"
            title={theme === 'dark' ? 'Svetla tema' : 'Tamna tema'}
          >
            {theme === 'dark' ? (
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
              </svg>
            ) : (
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
              </svg>
            )}
          </button>
        )}
      </div>
    </header>
  );
}
