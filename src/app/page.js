// src/app/page.js
'use client';

import Link from 'next/link';
import { useProgress } from '@/hooks/useProgress';
import { getAllLessons } from '@/config/navigation';
import { codingTasks } from '@/config/tasks';

const COURSES = [
  {
    id: 'oop',
    title: 'Objektno Orijentisano Programiranje',
    badge: 'Java',
    difficulty: 'Srednji nivo',
    description: 'Nauči kako da modeluješ stvarni svet kroz klase, objekte, enkapsulaciju, nasleđivanje, polimorfizam i UML.',
    slugs: ['oop-1', 'oop-2', 'oop-3', 'oop-4'],
    accent: {
      header: 'from-amber-500/15 via-orange-500/10 to-transparent dark:from-amber-500/20 dark:via-orange-500/10',
      icon: 'text-amber-600 dark:text-amber-400 bg-amber-100 dark:bg-amber-500/15 border-amber-200 dark:border-amber-500/30',
      badge: 'bg-amber-100 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300',
      bar: 'bg-amber-500',
      hoverBorder: 'hover:border-amber-400/70 dark:hover:border-amber-500/50',
      cta: 'text-amber-600 dark:text-amber-400',
    },
    iconPath: 'M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4',
  },
  {
    id: 'baze',
    title: 'Baze Podataka i Informacioni Sistemi',
    badge: 'SQL',
    difficulty: 'Osnovni nivo',
    description: 'Savladaj relacioni model podataka i vežbaj SELECT upite uživo u ugrađenom SQL simulatoru.',
    slugs: ['baze-podataka'],
    accent: {
      header: 'from-emerald-500/15 via-teal-500/10 to-transparent dark:from-emerald-500/20 dark:via-teal-500/10',
      icon: 'text-emerald-600 dark:text-emerald-400 bg-emerald-100 dark:bg-emerald-500/15 border-emerald-200 dark:border-emerald-500/30',
      badge: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300',
      bar: 'bg-emerald-500',
      hoverBorder: 'hover:border-emerald-400/70 dark:hover:border-emerald-500/50',
      cta: 'text-emerald-600 dark:text-emerald-400',
    },
    iconPath: 'M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4M4 7v10M12 21v-8M20 7v10',
  },
  {
    id: 'veb',
    title: 'Moderni Veb Razvoj',
    badge: 'HTML / CSS / JS',
    difficulty: 'Srednji nivo',
    description: 'Od strukture HTML-a i modernog CSS-a do JavaScript logike, DOM manipulacije, validacije i rada sa API-jem.',
    slugs: ['veb-1', 'veb-2', 'veb-3', 'veb-4', 'veb-5', 'veb-6'],
    accent: {
      header: 'from-indigo-500/15 via-violet-500/10 to-transparent dark:from-indigo-500/20 dark:via-violet-500/10',
      icon: 'text-indigo-600 dark:text-indigo-400 bg-indigo-100 dark:bg-indigo-500/15 border-indigo-200 dark:border-indigo-500/30',
      badge: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-500/15 dark:text-indigo-300',
      bar: 'bg-indigo-500',
      hoverBorder: 'hover:border-indigo-400/70 dark:hover:border-indigo-500/50',
      cta: 'text-indigo-600 dark:text-indigo-400',
    },
    iconPath: 'M9.75 17.25l4.5-4.5-4.5-4.5M21 12a9 9 0 11-18 0 9 9 0 0118 0z',
  },
];

export default function Home() {
  const { completedLessons } = useProgress();
  const allLessons = getAllLessons();
  const totalLessons = allLessons.length;
  const completedCount = completedLessons.length;
  const overallPct = totalLessons > 0 ? Math.round((completedCount / totalLessons) * 100) : 0;

  // First uncompleted lesson for smart "Continue learning" CTA
  const nextLesson = allLessons.find((l) => !completedLessons.includes(l.id)) || allLessons[0];

  const getCourseProgress = (slugs) => {
    const done = slugs.filter((s) => completedLessons.includes(s)).length;
    const pct = Math.round((done / slugs.length) * 100);
    const nextSlug = slugs.find((s) => !completedLessons.includes(s)) || slugs[0];
    return { done, total: slugs.length, pct, nextSlug };
  };

  return (
    <div className="flex flex-col gap-12 pb-16 animate-fadeIn">
      {/* 1. HERO SECTION */}
      <section className="relative overflow-hidden rounded-3xl border border-slate-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900/70 p-8 sm:p-12 shadow-sm">
        <div className="pointer-events-none absolute -top-24 -right-24 w-72 h-72 rounded-full bg-indigo-500/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-24 w-72 h-72 rounded-full bg-violet-500/10 blur-3xl" />

        <div className="relative max-w-3xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200/80 dark:border-indigo-800/60 text-indigo-700 dark:text-indigo-300 text-xs font-semibold mb-5">
            <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-pulse" />
            Interaktivna IT platforma • v2.0
          </div>

          <h1 className="text-3xl sm:text-5xl font-extrabold text-slate-900 dark:text-white tracking-tight leading-[1.15] mb-4">
            Nauči programiranje kroz{' '}
            <span className="bg-gradient-to-r from-indigo-600 to-violet-600 dark:from-indigo-400 dark:to-violet-400 bg-clip-text text-transparent">
              praktičan kod i vežbe
            </span>
          </h1>

          <p className="text-base sm:text-lg text-slate-600 dark:text-zinc-400 leading-relaxed mb-8 max-w-2xl">
            Strukturisane lekcije iz Jave, SQL baza podataka i modernog veb razvoja sa kvizovima,
            interaktivnim primerima i ugrađenom laboratorijom koda direktno u pretraživaču.
          </p>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              href={nextLesson.path}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm shadow-sm shadow-indigo-500/25 transition-all"
            >
              <span>{completedCount > 0 ? 'Nastavi učenje' : 'Započni prvu lekciju'}</span>
              <span>→</span>
            </Link>

            <Link
              href="/vezbaonica"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-slate-100 hover:bg-slate-200/80 dark:bg-zinc-800 dark:hover:bg-zinc-700/80 text-slate-800 dark:text-zinc-100 font-semibold text-sm border border-slate-200 dark:border-zinc-700 transition-all"
            >
              <svg className="w-4 h-4 text-violet-600 dark:text-violet-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
              </svg>
              <span>Laboratorija koda</span>
            </Link>
          </div>
        </div>
      </section>

      {/* 2. LIVE PROGRESS DASHBOARD */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white dark:bg-zinc-900/70 border border-slate-200/80 dark:border-zinc-800 rounded-2xl p-5 shadow-xs">
          <div className="text-xs font-semibold uppercase tracking-wider text-slate-400 dark:text-zinc-500 mb-2">
            Završene lekcije
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-slate-900 dark:text-white font-mono">
              {completedCount}
            </span>
            <span className="text-sm font-medium text-slate-400 dark:text-zinc-500">
              / {totalLessons} ukupno
            </span>
          </div>
        </div>

        <div className="bg-white dark:bg-zinc-900/70 border border-slate-200/80 dark:border-zinc-800 rounded-2xl p-5 shadow-xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400 dark:text-zinc-500">
              Ukupan napredak
            </span>
            <span className="text-sm font-mono font-bold text-indigo-600 dark:text-indigo-400">
              {overallPct}%
            </span>
          </div>
          <div className="w-full h-2.5 bg-slate-100 dark:bg-zinc-800 rounded-full overflow-hidden mt-3">
            <div
              className="h-full bg-gradient-to-r from-indigo-500 to-violet-500 rounded-full transition-all duration-700"
              style={{ width: `${overallPct}%` }}
            />
          </div>
        </div>

        <Link
          href="/vezbaonica"
          className="group bg-white dark:bg-zinc-900/70 border border-slate-200/80 dark:border-zinc-800 hover:border-violet-400/70 dark:hover:border-violet-500/60 rounded-2xl p-5 shadow-xs transition-all"
        >
          <div className="text-xs font-semibold uppercase tracking-wider text-slate-400 dark:text-zinc-500 mb-2">
            Praktična vežbaonica
          </div>
          <div className="flex items-center justify-between">
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-extrabold text-violet-600 dark:text-violet-400 font-mono">
                {codingTasks.length}
              </span>
              <span className="text-sm font-medium text-slate-500 dark:text-zinc-400">
                zadataka za kodiranje
              </span>
            </div>
            <span className="text-violet-500 group-hover:translate-x-1 transition-transform font-bold">→</span>
          </div>
        </Link>
      </section>

      {/* 3. CURRICULUM COURSE CARDS */}
      <section>
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-6">
          <div>
            <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              Izaberi svoj put učenja
            </h2>
            <p className="text-sm text-slate-500 dark:text-zinc-400 mt-1">
              Svaka oblast prati tvoj napredak i vodi te korak po korak kroz gradivo.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {COURSES.map((course) => {
            const { done, total, pct, nextSlug } = getCourseProgress(course.slugs);
            return (
              <Link
                key={course.id}
                href={`/predmeti/${nextSlug}`}
                className={`group flex flex-col bg-white dark:bg-zinc-900/70 rounded-2xl border border-slate-200/80 dark:border-zinc-800 ${course.accent.hoverBorder} shadow-xs hover:shadow-lg hover:-translate-y-1 transition-all duration-200 overflow-hidden`}
              >
                {/* Top Accent Strip */}
                <div className={`p-6 pb-4 bg-gradient-to-br ${course.accent.header}`}>
                  <div className="flex items-center justify-between mb-4">
                    <div className={`w-11 h-11 rounded-xl border flex items-center justify-center ${course.accent.icon}`}>
                      <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d={course.iconPath} />
                      </svg>
                    </div>
                    <span className={`text-[11px] font-bold px-2.5 py-1 rounded-full ${course.accent.badge}`}>
                      {course.badge}
                    </span>
                  </div>

                  <h3 className="text-lg font-bold text-slate-900 dark:text-white leading-snug mb-1.5 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                    {course.title}
                  </h3>
                  <div className="text-xs font-medium text-slate-500 dark:text-zinc-400">
                    {total} {total === 1 ? 'lekcija' : 'lekcija'} • {course.difficulty}
                  </div>
                </div>

                {/* Body & Progress */}
                <div className="p-6 pt-3 flex-1 flex flex-col">
                  <p className="text-sm text-slate-600 dark:text-zinc-400 leading-relaxed mb-6 flex-1">
                    {course.description}
                  </p>

                  <div className="mt-auto">
                    <div className="flex items-center justify-between text-xs mb-1.5">
                      <span className="font-medium text-slate-500 dark:text-zinc-400">
                        {done}/{total} završeno
                      </span>
                      <span className="font-mono font-bold text-slate-700 dark:text-zinc-200">
                        {pct}%
                      </span>
                    </div>
                    <div className="w-full h-1.5 bg-slate-100 dark:bg-zinc-800 rounded-full overflow-hidden mb-5">
                      <div
                        className={`h-full ${course.accent.bar} rounded-full transition-all duration-700`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>

                    <div className={`text-sm font-bold flex items-center gap-1.5 ${course.accent.cta}`}>
                      <span>{done > 0 && done < total ? 'Nastavi kurs' : done === total ? 'Ponovi gradivo' : 'Započni kurs'}</span>
                      <span className="group-hover:translate-x-1 transition-transform">→</span>
                    </div>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
