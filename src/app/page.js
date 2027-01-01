// src/app/page.js
'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useProgress } from '@/hooks/useProgress';
import { getAllLessons } from '@/config/navigation';
import { TOTAL_TASKS_COUNT } from '@/config/tasksMeta';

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
    description: 'Savladaj relacioni model, filtriranje (WHERE), agregaciju (GROUP BY) i spajanje tabela (JOIN) uz SQL simulator.',
    slugs: ['baze-podataka', 'sql-2', 'sql-3', 'sql-4'],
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
    title: 'Veb Programiranje (IV razred)',
    badge: 'HTML / CSS / JS / PHP',
    difficulty: 'Srednji / Napredni',
    description: 'Od OSI modela, HTTP-a, HTML/CSS/JS frontenda do serverskog programiranja u PHP-u, MySQL baza, sesija, WordPress-a i ASP.NET-a.',
    slugs: [
      'veb-0-mreze',
      'veb-1',
      'veb-2',
      'veb-3',
      'veb-4',
      'veb-5',
      'veb-6',
      'veb-7-php-osnove',
      'veb-8-php-mysql-sesije',
      'veb-9-oop-php-wp-aspnet',
    ],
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
  {
    id: 'python',
    title: 'Python i Algoritmi',
    badge: 'Python 3',
    difficulty: 'Početni / Srednji',
    description: 'Promenljive, petlje, liste, rečnici, funkcije i mini-projekti sa izvršavanjem pravog Python 3 koda.',
    slugs: ['python-1', 'python-2', 'python-3', 'python-4'],
    accent: {
      header: 'from-sky-500/15 via-cyan-500/10 to-transparent dark:from-sky-500/20 dark:via-cyan-500/10',
      icon: 'text-sky-600 dark:text-sky-400 bg-sky-100 dark:bg-sky-500/15 border-sky-200 dark:border-sky-500/30',
      badge: 'bg-sky-100 text-sky-800 dark:bg-sky-500/15 dark:text-sky-300',
      bar: 'bg-sky-500',
      hoverBorder: 'hover:border-sky-400/70 dark:hover:border-sky-500/50',
      cta: 'text-sky-600 dark:text-sky-400',
    },
    iconPath: 'M8 9l3 3-3 3m5 0h3M5 20h14a2 2 0 002-2V6a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z',
  },
  {
    id: 'c-csharp',
    title: 'C i C# Programiranje',
    badge: 'C / C#',
    difficulty: 'Srednji nivo',
    description: 'Temelji jezika C (nizovi, petlje, memorija) i moderan objektno-orijentisan C# sa listama i LINQ-om.',
    slugs: ['c-1', 'csharp-1'],
    accent: {
      header: 'from-violet-500/15 via-purple-500/10 to-transparent dark:from-violet-500/20 dark:via-purple-500/10',
      icon: 'text-violet-600 dark:text-violet-400 bg-violet-100 dark:bg-violet-500/15 border-violet-200 dark:border-violet-500/30',
      badge: 'bg-violet-100 text-violet-800 dark:bg-violet-500/15 dark:text-violet-300',
      bar: 'bg-violet-500',
      hoverBorder: 'hover:border-violet-400/70 dark:hover:border-violet-500/50',
      cta: 'text-violet-600 dark:text-violet-400',
    },
    iconPath: 'M14 10l-2 1m0 0l-2-1m2 1v2.5M20 7l-2 1m2-1l-2-1m2 1v2.5M14 4l-2-1-2 1M4 7l2-1M4 7l2 1M4 7v2.5M12 21l-2-1m2 1l2-1m-2 1v-2.5M6 18l-2-1v-2.5M18 18l2-1v-2.5',
  },
  {
    id: 'git',
    title: 'Git i GitHub u praksi',
    badge: 'Git',
    difficulty: 'Osnovni nivo',
    description: 'Kontrola verzija, commit-ovi, grane i timski rad na GitHub-u za školske i profesionalne projekte.',
    slugs: ['git-1', 'git-2'],
    accent: {
      header: 'from-rose-500/15 via-pink-500/10 to-transparent dark:from-rose-500/20 dark:via-pink-500/10',
      icon: 'text-rose-600 dark:text-rose-400 bg-rose-100 dark:bg-rose-500/15 border-rose-200 dark:border-rose-500/30',
      badge: 'bg-rose-100 text-rose-800 dark:bg-rose-500/15 dark:text-rose-300',
      bar: 'bg-rose-500',
      hoverBorder: 'hover:border-rose-400/70 dark:hover:border-rose-500/50',
      cta: 'text-rose-600 dark:text-rose-400',
    },
    iconPath: 'M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4',
  },
  {
    id: 'primena',
    title: 'Primena računara (I razred)',
    badge: 'IKT / Excel / CSV',
    difficulty: 'I razred gimnazije',
    description: 'IKT u društvu, operativni sistemi i bezbednost, digitalni dokumenti, Excel/Calc formule i Pivot tabele, i otvoreni podaci (CSV/JSON).',
    slugs: [
      'primena-1-ikt',
      'primena-2-os',
      'primena-3-dokumenti',
      'primena-4-tabele',
      'primena-5-otvoreni-podaci',
    ],
    accent: {
      header: 'from-teal-500/15 via-cyan-500/10 to-transparent dark:from-teal-500/20 dark:via-cyan-500/10',
      icon: 'text-teal-600 dark:text-teal-400 bg-teal-100 dark:bg-teal-500/15 border-teal-200 dark:border-teal-500/30',
      badge: 'bg-teal-100 text-teal-800 dark:bg-teal-500/15 dark:text-teal-300',
      bar: 'bg-teal-500',
      hoverBorder: 'hover:border-teal-400/70 dark:hover:border-teal-500/50',
      cta: 'text-teal-600 dark:text-teal-400',
    },
    iconPath: 'M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z',
  },
  {
    id: 'paradigme',
    title: 'Programske paradigme (IV razred)',
    badge: 'PROLOG / Haskell / AI',
    difficulty: 'IV razred gimnazije',
    description: 'Logičko programiranje (PROLOG, rezolucija, bektreking), funkcionalno programiranje (Haskell, map/filter/fold, monade) i Mašinsko učenje (kNN, AI etika).',
    slugs: [
      'paradigme-1-pregled',
      'paradigme-2-logika',
      'paradigme-3-prolog-osnove',
      'paradigme-4-prolog-liste-rez',
      'paradigme-5-fp-osnove',
      'paradigme-6-fp-liste-hof',
      'paradigme-7-fp-tipovi-monade',
      'paradigme-8-ai-ml-uvod',
      'paradigme-9-ml-knn-metrike',
      'paradigme-10-ai-etika',
    ],
    accent: {
      header: 'from-fuchsia-500/15 via-purple-500/10 to-transparent dark:from-fuchsia-500/20 dark:via-purple-500/10',
      icon: 'text-fuchsia-600 dark:text-fuchsia-400 bg-fuchsia-100 dark:bg-fuchsia-500/15 border-fuchsia-200 dark:border-fuchsia-500/30',
      badge: 'bg-fuchsia-100 text-fuchsia-800 dark:bg-fuchsia-500/15 dark:text-fuchsia-300',
      bar: 'bg-fuchsia-500',
      hoverBorder: 'hover:border-fuchsia-400/70 dark:hover:border-fuchsia-500/50',
      cta: 'text-fuchsia-600 dark:text-fuchsia-400',
    },
    iconPath: 'M13 10V3L4 14h7v7l9-11h-7z',
  },
];

export default function Home() {
  const { completedLessons } = useProgress();
  const [allowedSlugs, setAllowedSlugs] = useState(null);

  useEffect(() => {
    let active = true;
    const loadAllowed = async () => {
      try {
        const res = await fetch('/api/lessons');
        if (!res.ok) return;
        const data = await res.json();
        if (active && Array.isArray(data.lessons)) {
          setAllowedSlugs(new Set(data.lessons.map((l) => l.slug)));
        }
      } catch {
        // fallback to full list
      }
    };
    loadAllowed();
    window.addEventListener('auth-changed', loadAllowed);
    return () => {
      active = false;
      window.removeEventListener('auth-changed', loadAllowed);
    };
  }, []);

  const visibleCourses = COURSES.map((c) => {
    const slugs = allowedSlugs ? c.slugs.filter((s) => allowedSlugs.has(s)) : c.slugs;
    return { ...c, slugs };
  }).filter((c) => c.slugs.length > 0);

  const allLessons = getAllLessons().filter((l) => !allowedSlugs || allowedSlugs.has(l.id));
  const totalLessons = allLessons.length;
  const completedCount = allLessons.filter((l) => completedLessons.includes(l.id)).length;
  const overallPct = totalLessons > 0 ? Math.round((completedCount / totalLessons) * 100) : 0;

  const nextLesson = allLessons.find((l) => !completedLessons.includes(l.id)) || allLessons[0] || { path: '/vezbaonica' };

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
                {TOTAL_TASKS_COUNT}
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
          {visibleCourses.map((course) => {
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
