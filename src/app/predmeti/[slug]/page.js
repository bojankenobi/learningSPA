// src/app/predmeti/[slug]/page.js
import Link from 'next/link';
import { notFound } from 'next/navigation';

import TableOfContents from '@/components/TableOfContents';
import SqlEditor from '@/components/SqlEditor';
import ZadatakZaVezbu from '@/components/ZadatakZaVezbu';
import Pagination from '@/components/Pagination';
import HtmlPreviewer from '@/components/HtmlPreviewer';
import Quiz from '@/components/Quiz';
import CompleteButton from '@/components/CompleteButton';
import MarkdownRenderer from '@/components/MarkdownRenderer';

import { getLessonBySlug, getAllLessonsFromDb } from '@/lib/lessons';
import { getSessionUser } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export default async function PredmetPage({ params }) {
  const { slug } = await params;
  const user = await getSessionUser();
  const { lesson, locked } = await getLessonBySlug(slug, user);

  if (locked) {
    return (
      <div className="max-w-lg mx-auto py-20 text-center bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 rounded-3xl p-8 animate-fadeIn">
        <div className="text-3xl mb-3">🔒</div>
        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white mb-2">
          Lekcija nije otključana za tvoje odeljenje
        </h1>
        <p className="text-sm text-slate-500 dark:text-zinc-400 mb-6">
          Profesor trenutno nije dodelio ovu oblast odeljenju <b>{user?.class_name}</b>.
        </p>
        <Link
          href="/"
          className="inline-flex px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm"
        >
          ← Nazad na moje lekcije
        </Link>
      </div>
    );
  }

  if (!lesson) {
    notFound();
  }

  const allLessons = await getAllLessonsFromDb({ user });
  const currentIdx = allLessons.findIndex((l) => l.slug === slug);
  const prev =
    currentIdx > 0
      ? { title: allLessons[currentIdx - 1].title, path: `/predmeti/${allLessons[currentIdx - 1].slug}` }
      : null;
  const next =
    currentIdx >= 0 && currentIdx < allLessons.length - 1
      ? { title: allLessons[currentIdx + 1].title, path: `/predmeti/${allLessons[currentIdx + 1].slug}` }
      : null;

  const wordCount = String(lesson.content_md || '').split(/\s+/).filter(Boolean).length;
  const readingMinutes = Math.max(2, Math.round(wordCount / 180));

  const quizzes = Array.isArray(lesson.quizzes) ? lesson.quizzes : [];

  return (
    <div className="flex flex-col xl:flex-row gap-10 max-w-7xl mx-auto relative animate-fadeIn">
      <div className="flex-1 w-full min-w-0 pb-20">
        {/* Lesson Header / Meta Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-8 pb-4 border-b border-slate-200/80 dark:border-zinc-800">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-zinc-400">
            <Link href="/" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
              Početna
            </Link>
            <span>/</span>
            <span className="px-2 py-0.5 rounded-md bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 font-semibold">
              {lesson.category_title}
            </span>
            <span className="hidden sm:inline">/</span>
            <span className="hidden sm:inline text-slate-700 dark:text-zinc-200 font-semibold">
              {lesson.title}
            </span>
          </div>

          <span className="inline-flex items-center gap-1.5 text-xs font-mono text-slate-400 dark:text-zinc-500">
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            ~{readingMinutes} min čitanja
          </span>
        </div>

        {/* Pure Markdown Content from NeonDB */}
        <MarkdownRenderer content={lesson.content_md} />

        {/* Structured Interactive Blocks */}
        {lesson.has_html_preview && <HtmlPreviewer />}

        {lesson.sql_exercise?.ocekivaniUpit && (
          <SqlEditor
            ocekivaniUpit={lesson.sql_exercise.ocekivaniUpit}
            porukaUspesno={lesson.sql_exercise.porukaUspesno}
          />
        )}

        {lesson.code_exercise?.naslov && (
          <ZadatakZaVezbu
            naslov={lesson.code_exercise.naslov}
            kod={lesson.code_exercise.kod}
            analiza={lesson.code_exercise.analiza}
          />
        )}

        {quizzes.map((q, idx) => (
          <Quiz
            key={idx}
            pitanje={q.pitanje}
            opcije={q.opcije}
            tacanOdgovorIndex={String(q.tacanOdgovorIndex ?? 0)}
          />
        ))}

        {/* Completion & Pagination */}
        <CompleteButton slug={slug} />
        <Pagination prev={prev} next={next} />
      </div>

      <TableOfContents />
    </div>
  );
}
