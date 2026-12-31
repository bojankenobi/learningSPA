// src/components/CompleteButton.jsx
'use client';
import { useProgress } from '@/hooks/useProgress';

export default function CompleteButton({ slug }) {
  const { completedLessons, toggleLesson } = useProgress();
  const isDone = completedLessons.includes(slug);

  return (
    <div
      className={`not-prose mt-12 p-6 rounded-2xl border transition-all flex flex-col sm:flex-row items-center justify-between gap-4 ${
        isDone
          ? 'bg-emerald-50/70 dark:bg-emerald-950/25 border-emerald-200 dark:border-emerald-800/60'
          : 'bg-white dark:bg-zinc-900/70 border-slate-200 dark:border-zinc-800'
      }`}
    >
      <div className="text-center sm:text-left">
        <div className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-zinc-500 mb-1">
          {isDone ? 'Status lekcije: Završeno' : 'Napredak u kursu'}
        </div>
        <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
          {isDone ? 'Svaka čast! Uspešno si savladao ovu lekciju.' : 'Da li si savladao ovo gradivo?'}
        </h3>
      </div>

      <button
        type="button"
        onClick={() => toggleLesson(slug)}
        className={`px-6 py-3 rounded-xl font-semibold text-sm transition-all shadow-sm shrink-0 cursor-pointer ${
          isDone
            ? 'bg-emerald-600 hover:bg-emerald-500 text-white'
            : 'bg-indigo-600 hover:bg-indigo-500 text-white'
        }`}
      >
        {isDone ? '✓ Završeno (poništi)' : 'Označi kao završeno'}
      </button>
    </div>
  );
}
