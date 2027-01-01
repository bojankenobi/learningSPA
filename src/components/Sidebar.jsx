// src/components/Sidebar.jsx
'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { navItems, getAllLessons } from '@/config/navigation';
import { useProgress } from '@/hooks/useProgress';

const CATEGORY_DOT = {
  Java: 'bg-amber-500',
  SQL: 'bg-emerald-500',
  Frontend: 'bg-indigo-500',
  Python: 'bg-sky-500',
  C: 'bg-violet-500',
  Git: 'bg-rose-500',
  Primena: 'bg-teal-500',
  Paradigme: 'bg-fuchsia-500',
};

function NavCategory({ kategorija, pathname, onLinkClick, completedLessons }) {
  const [isOpen, setIsOpen] = useState(true);

  const completedInCat = kategorija.subItems
    ? kategorija.subItems.filter((l) => completedLessons.includes(l.id)).length
    : 0;

  return (
    <div className="mb-1">
      {kategorija.subItems ? (
        <>
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="w-full flex items-center justify-between px-2.5 py-2 text-slate-600 hover:text-slate-900 dark:text-zinc-400 dark:hover:text-zinc-100 hover:bg-slate-100/80 dark:hover:bg-zinc-800/60 transition-colors rounded-lg group outline-none cursor-pointer"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <span className={`w-2 h-2 rounded-full shrink-0 ${CATEGORY_DOT[kategorija.category] || 'bg-indigo-500'}`} />
              <span className="text-xs font-bold uppercase tracking-wider truncate">
                {kategorija.title}
              </span>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <span className="text-[10px] font-mono text-slate-400 dark:text-zinc-500">
                {completedInCat}/{kategorija.subItems.length}
              </span>
              <svg
                className={`w-3.5 h-3.5 text-slate-400 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </div>
          </button>

          <div
            className={`grid transition-[grid-template-rows] duration-200 ease-in-out ${
              isOpen ? 'grid-rows-[1fr] opacity-100 mb-3' : 'grid-rows-[0fr] opacity-0'
            }`}
          >
            <div className="overflow-hidden">
              <ul className="space-y-0.5 border-l border-slate-200 dark:border-zinc-800 ml-3.5 pl-2.5 mt-1">
                {kategorija.subItems.map((lekcija) => {
                  const isActive = pathname === lekcija.path;
                  const isDone = completedLessons.includes(lekcija.id);
                  return (
                    <li key={lekcija.id}>
                      <Link
                        href={lekcija.path}
                        onClick={onLinkClick}
                        className={`flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg text-sm transition-all duration-150 ${
                          isActive
                            ? 'bg-indigo-600 text-white font-medium shadow-sm shadow-indigo-500/20'
                            : 'text-slate-600 dark:text-zinc-400 hover:bg-slate-100 dark:hover:bg-zinc-800/70 hover:text-slate-900 dark:hover:text-white'
                        }`}
                      >
                        <span className="truncate">{lekcija.title}</span>
                        {isDone && (
                          <span
                            className={`shrink-0 w-4 h-4 rounded-full flex items-center justify-center text-[10px] font-bold ${
                              isActive
                                ? 'bg-white/20 text-white'
                                : 'bg-emerald-100 dark:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400'
                            }`}
                            title="Završeno"
                          >
                            ✓
                          </span>
                        )}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>
        </>
      ) : (
        kategorija.path && (
          <Link
            href={kategorija.path}
            onClick={onLinkClick}
            className={`flex items-center gap-2.5 px-2.5 py-2.5 mt-3 rounded-xl text-xs font-bold uppercase tracking-wider transition-all duration-150 border ${
              pathname === kategorija.path
                ? 'bg-violet-600 border-violet-500 text-white shadow-sm shadow-violet-500/25'
                : 'bg-violet-50/70 dark:bg-violet-950/30 border-violet-200/70 dark:border-violet-800/50 text-violet-700 dark:text-violet-300 hover:bg-violet-100 dark:hover:bg-violet-950/60'
            }`}
          >
            {kategorija.icon && (
              <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d={kategorija.icon} />
              </svg>
            )}
            <span>{kategorija.title}</span>
          </Link>
        )
      )}
    </div>
  );
}

export default function Sidebar() {
  const pathname = usePathname();
  const { completedLessons } = useProgress();
  const [dynamicNavItems, setDynamicNavItems] = useState(navItems);
  const [totalLessons, setTotalLessons] = useState(getAllLessons().length);

  useEffect(() => {
    let active = true;
    const loadLessons = async () => {
      try {
        const res = await fetch('/api/lessons');
        if (!res.ok) return;
        const data = await res.json();
        if (!active || !Array.isArray(data.lessons)) return;

        // Group DB lessons by category while preserving static tool links (/vezbaonica, /testovi, /podsetnik)
        const groups = new Map();
        data.lessons.forEach((l) => {
          if (!groups.has(l.category)) {
            groups.set(l.category, {
              id: `cat-${l.category}`,
              title: l.category_title || l.category,
              category: l.category,
              subItems: [],
            });
          }
          groups.get(l.category).subItems.push({
            id: l.slug,
            title: l.title,
            path: `/predmeti/${l.slug}`,
          });
        });

        const staticLinks = navItems.filter((item) => !item.subItems);
        setDynamicNavItems([...Array.from(groups.values()), ...staticLinks]);
        setTotalLessons(data.lessons.length);
      } catch {
        // fallback to static navItems
      }
    };
    loadLessons();
    window.addEventListener('auth-changed', loadLessons);
    return () => {
      active = false;
      window.removeEventListener('auth-changed', loadLessons);
    };
  }, []);

  const visibleCompleted = completedLessons.length;
  const pct = totalLessons > 0 ? Math.min(100, Math.round((visibleCompleted / totalLessons) * 100)) : 0;

  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [isDesktopOpen, setIsDesktopOpen] = useState(true);

  useEffect(() => {
    const handleToggle = () => {
      if (window.innerWidth < 768) {
        setIsMobileOpen((prev) => !prev);
      } else {
        setIsDesktopOpen((prev) => !prev);
      }
    };

    window.addEventListener('toggle-sidebar', handleToggle);
    return () => window.removeEventListener('toggle-sidebar', handleToggle);
  }, []);

  const closeMobileSidebar = () => {
    if (window.innerWidth < 768) {
      setIsMobileOpen(false);
    }
  };

  return (
    <>
      {isMobileOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 md:hidden backdrop-blur-sm animate-fadeIn"
          onClick={closeMobileSidebar}
        />
      )}

      <aside
        className={`
          fixed top-0 left-0 z-50 h-screen bg-white dark:bg-zinc-900/95 border-r border-slate-200/80 dark:border-zinc-800 shrink-0 flex flex-col
          transition-all duration-300 ease-in-out w-72
          ${isMobileOpen ? 'translate-x-0' : '-translate-x-full'}
          md:sticky md:top-0
          ${isDesktopOpen ? 'md:translate-x-0 md:mr-0' : 'md:-translate-x-full md:-ml-72 md:border-none'}
        `}
      >
        {/* Brand Header */}
        <div className="flex items-center justify-between px-5 h-16 border-b border-slate-200/80 dark:border-zinc-800 shrink-0">
          <Link
            href="/"
            onClick={closeMobileSidebar}
            className="flex items-center gap-2.5 group outline-none"
          >
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-600 to-violet-600 flex items-center justify-center text-white font-mono font-bold text-sm shadow-sm shadow-indigo-500/30">
              {'</>'}
            </div>
            <div>
              <div className="text-sm font-extrabold text-slate-900 dark:text-white tracking-tight leading-none">
                IT Škola
              </div>
              <div className="text-[10px] font-medium text-slate-400 dark:text-zinc-500 mt-0.5">
                Interaktivni kurikulum
              </div>
            </div>
          </Link>

          <button
            onClick={closeMobileSidebar}
            aria-label="Zatvori meni"
            className="md:hidden p-1.5 text-slate-400 hover:text-slate-700 dark:text-zinc-400 dark:hover:text-white rounded-lg"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Navigation List */}
        <nav className="flex-1 overflow-y-auto px-3 py-4">
          {dynamicNavItems.map((kategorija) => (
            <NavCategory
              key={kategorija.id}
              kategorija={kategorija}
              pathname={pathname}
              onLinkClick={closeMobileSidebar}
              completedLessons={completedLessons}
            />
          ))}
        </nav>

        {/* Bottom Overall Progress Card */}
        <div className="p-4 border-t border-slate-200/80 dark:border-zinc-800 bg-slate-50/70 dark:bg-zinc-950/50 shrink-0">
          <div className="flex items-center justify-between text-xs mb-1.5">
            <span className="font-semibold text-slate-600 dark:text-zinc-300">Tvoj napredak</span>
            <span className="font-mono font-bold text-indigo-600 dark:text-indigo-400">{pct}%</span>
          </div>
          <div className="w-full h-1.5 bg-slate-200 dark:bg-zinc-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-indigo-500 to-violet-500 rounded-full transition-all duration-500"
              style={{ width: `${pct}%` }}
            />
          </div>
          <div className="text-[11px] text-slate-400 dark:text-zinc-500 mt-1.5">
            Završeno {completedLessons.length} od {totalLessons} lekcija
          </div>
        </div>
      </aside>
    </>
  );
}
