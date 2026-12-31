// src/components/Pagination.jsx
import Link from 'next/link';
import React from 'react';

export default function Pagination({ prev, next }) {
  if (!prev && !next) return null;

  return (
    <div className="not-prose mt-10 pt-8 border-t border-slate-200 dark:border-zinc-800 flex flex-col sm:flex-row justify-between gap-4 animate-fadeIn">
      {prev ? (
        <Link
          href={prev.path}
          className="group flex flex-col items-start p-4 rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/70 hover:border-indigo-400 dark:hover:border-indigo-500/60 hover:shadow-sm transition-all w-full sm:w-1/2"
        >
          <span className="text-xs font-semibold text-slate-400 dark:text-zinc-500 mb-1 flex items-center gap-1.5">
            <span className="group-hover:-translate-x-0.5 transition-transform">←</span>
            Prethodna lekcija
          </span>
          <span className="font-bold text-sm sm:text-base text-slate-800 dark:text-zinc-100 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
            {prev.title}
          </span>
        </Link>
      ) : (
        <div className="hidden sm:block w-1/2" />
      )}

      {next ? (
        <Link
          href={next.path}
          className="group flex flex-col items-end text-right p-4 rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/70 hover:border-indigo-400 dark:hover:border-indigo-500/60 hover:shadow-sm transition-all w-full sm:w-1/2"
        >
          <span className="text-xs font-semibold text-slate-400 dark:text-zinc-500 mb-1 flex items-center gap-1.5">
            Sledeća lekcija
            <span className="group-hover:translate-x-0.5 transition-transform">→</span>
          </span>
          <span className="font-bold text-sm sm:text-base text-slate-800 dark:text-zinc-100 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
            {next.title}
          </span>
        </Link>
      ) : (
        <div className="hidden sm:block w-1/2" />
      )}
    </div>
  );
}
