// src/components/ZadatakZaVezbu.jsx
'use client';

import { useState } from 'react';

export default function ZadatakZaVezbu({ naslov, kod, analiza }) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="not-prose my-8 border border-slate-200 dark:border-zinc-800 rounded-2xl overflow-hidden bg-white dark:bg-zinc-900/80 shadow-xs transition-all">
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between p-4 sm:p-5 text-left hover:bg-slate-50 dark:hover:bg-zinc-800/60 transition-colors group cursor-pointer"
      >
        <div className="flex items-center gap-3">
          <div
            className={`p-2 rounded-xl transition-colors ${
              isOpen
                ? 'bg-indigo-600 text-white'
                : 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400'
            }`}
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17H4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.989-2.386l-.548-.547z" />
            </svg>
          </div>
          <span className="font-semibold text-sm sm:text-base text-slate-800 dark:text-zinc-100">
            {isOpen ? 'Sakrij rešenje' : naslov}
          </span>
        </div>

        <svg
          className={`w-5 h-5 text-slate-400 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {isOpen && (
        <div className="border-t border-slate-200 dark:border-zinc-800 bg-slate-50/70 dark:bg-zinc-950/60 p-5 space-y-5 animate-fadeIn">
          <div>
            <div className="text-[11px] font-mono font-bold uppercase tracking-widest text-indigo-600 dark:text-indigo-400 mb-2">
              Kod rešenja
            </div>
            <pre className="p-4 rounded-xl bg-zinc-950 text-amber-200 font-mono text-sm overflow-x-auto border border-zinc-800">
              <code>{kod}</code>
            </pre>
          </div>

          {analiza && (
            <div>
              <div className="text-[11px] font-mono font-bold uppercase tracking-widest text-slate-400 dark:text-zinc-500 mb-2">
                Objašnjenje
              </div>
              <p className="text-slate-700 dark:text-zinc-300 leading-relaxed text-sm bg-white dark:bg-zinc-900 p-4 rounded-xl border-l-4 border-indigo-500">
                {analiza}
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
