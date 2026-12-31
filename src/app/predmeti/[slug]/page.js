// src/app/predmeti/[slug]/page.js
import fs from 'fs';
import path from 'path';
import Link from 'next/link';
import { MDXRemote } from 'next-mdx-remote/rsc';
import { notFound } from 'next/navigation';
import rehypeHighlight from 'rehype-highlight';

import TableOfContents from '@/components/TableOfContents';
import SqlEditor from '@/components/SqlEditor';
import ZadatakZaVezbu from '@/components/ZadatakZaVezbu';
import Pagination from '@/components/Pagination';
import HtmlPreviewer from '@/components/HtmlPreviewer';
import Quiz from '@/components/Quiz';
import CodePlayground from '@/components/CodePlayground';
import CompleteButton from '@/components/CompleteButton';
import CodeBlockPre from '@/components/CodeBlockPre';

import { getAdjacentLessons, navItems } from '@/config/navigation';

export default async function PredmetPage({ params }) {
  const { slug } = await params;
  const { prev, next } = getAdjacentLessons(slug);

  const filePath = path.join(process.cwd(), 'sadrzaj', `${slug}.mdx`);
  let fileContent;
  try {
    fileContent = fs.readFileSync(filePath, 'utf8');
  } catch {
    notFound();
  }

  // Find category & lesson title for breadcrumb metadata
  let categoryTitle = 'Lekcija';
  let lessonTitle = slug;
  for (const cat of navItems) {
    const found = cat.subItems?.find((l) => l.id === slug);
    if (found) {
      categoryTitle = cat.title;
      lessonTitle = found.title;
      break;
    }
  }

  const wordCount = fileContent.split(/\s+/).filter(Boolean).length;
  const readingMinutes = Math.max(2, Math.round(wordCount / 180));

  const mdxOptions = { mdxOptions: { rehypePlugins: [rehypeHighlight] } };

  const customComponents = {
    SqlEditor,
    ZadatakZaVezbu,
    HtmlPreviewer,
    Quiz,
    CodePlayground,
    pre: CodeBlockPre,
  };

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
              {categoryTitle}
            </span>
            <span className="hidden sm:inline">/</span>
            <span className="hidden sm:inline text-slate-700 dark:text-zinc-200 font-semibold">
              {lessonTitle}
            </span>
          </div>

          <span className="inline-flex items-center gap-1.5 text-xs font-mono text-slate-400 dark:text-zinc-500">
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            ~{readingMinutes} min čitanja
          </span>
        </div>

        {/* MDX Article */}
        <article
          className="prose prose-slate lg:prose-lg max-w-none dark:prose-invert
                     prose-headings:font-extrabold prose-headings:tracking-tight
                     prose-headings:text-slate-900 dark:prose-headings:text-white
                     prose-a:text-indigo-600 dark:prose-a:text-indigo-400 prose-a:no-underline hover:prose-a:underline
                     prose-code:text-indigo-600 dark:prose-code:text-indigo-300 prose-code:before:content-none prose-code:after:content-none
                     prose-h2:scroll-mt-24 prose-h3:scroll-mt-24"
        >
          <MDXRemote
            source={fileContent}
            options={mdxOptions}
            components={customComponents}
          />
        </article>

        {/* Lesson Completion Toggle */}
        <CompleteButton slug={slug} />

        {/* Next / Previous Lesson */}
        <Pagination prev={prev} next={next} />
      </div>

      <TableOfContents />
    </div>
  );
}
