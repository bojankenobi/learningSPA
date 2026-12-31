// src/components/Quiz.jsx
'use client';

import React, { useState } from 'react';

export default function Quiz({ pitanje = 'Pitanje nije definisano', opcije = '', tacanOdgovorIndex = '0' }) {
  const parsiraneOpcije = typeof opcije === 'string' ? opcije.split('|') : [];
  const tacanIndex = parseInt(tacanOdgovorIndex, 10);

  const [izabrano, setIzabrano] = useState(null);
  const [potvrdjeno, setPotvrdjeno] = useState(false);

  if (parsiraneOpcije.length === 0 || parsiraneOpcije[0] === '') {
    return (
      <div className="not-prose my-8 p-4 bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800 rounded-xl text-rose-600 dark:text-rose-400 text-sm font-medium">
        Greška: Opcije nisu ubačene. Koristite znak | da odvojite odgovore.
      </div>
    );
  }

  const proveriOdgovor = () => {
    if (izabrano !== null) {
      setPotvrdjeno(true);
      const isCorrect = izabrano === tacanIndex;
      fetch('/api/quiz', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          lessonSlug: typeof window !== 'undefined' ? window.location.pathname.split('/').pop() : '',
          quizTitle: pitanje,
          score: isCorrect ? 1 : 0,
          maxScore: 1,
        }),
      }).catch(() => {});
    }
  };

  const resetQuiz = () => {
    setIzabrano(null);
    setPotvrdjeno(false);
  };

  return (
    <div className="not-prose my-8 p-6 bg-white dark:bg-zinc-900/80 rounded-2xl border border-slate-200 dark:border-zinc-800 shadow-xs animate-fadeIn">
      <div className="text-[11px] font-bold uppercase tracking-widest text-indigo-600 dark:text-indigo-400 mb-2">
        Provera znanja
      </div>
      <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white mb-5 leading-snug">
        {pitanje}
      </h3>

      <div className="space-y-2.5 mb-5">
        {parsiraneOpcije.map((opcija, index) => {
          let stilovi =
            'border-slate-200 dark:border-zinc-800 hover:border-indigo-400 dark:hover:border-indigo-500/60 bg-slate-50/50 dark:bg-zinc-950/40 text-slate-700 dark:text-zinc-200';

          if (potvrdjeno) {
            if (index === tacanIndex) {
              stilovi = 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-500 text-emerald-800 dark:text-emerald-300';
            } else if (izabrano === index) {
              stilovi = 'bg-rose-50 dark:bg-rose-950/30 border-rose-500 text-rose-800 dark:text-rose-300';
            } else {
              stilovi = 'opacity-45 border-slate-200 dark:border-zinc-800 text-slate-500';
            }
          } else if (izabrano === index) {
            stilovi = 'border-indigo-600 dark:border-indigo-500 bg-indigo-50/70 dark:bg-indigo-950/40 text-indigo-900 dark:text-white';
          }

          return (
            <button
              key={index}
              type="button"
              onClick={() => !potvrdjeno && setIzabrano(index)}
              disabled={potvrdjeno}
              className={`w-full text-left px-4 py-3.5 rounded-xl border-2 transition-all duration-150 text-sm font-medium cursor-pointer disabled:cursor-default ${stilovi}`}
            >
              {opcija.trim()}
            </button>
          );
        })}
      </div>

      {!potvrdjeno ? (
        <button
          type="button"
          onClick={proveriOdgovor}
          disabled={izabrano === null}
          className="w-full bg-indigo-600 disabled:bg-slate-200 dark:disabled:bg-zinc-800 disabled:text-slate-400 dark:disabled:text-zinc-600 disabled:cursor-not-allowed hover:bg-indigo-500 text-white py-3 rounded-xl font-semibold text-sm transition-colors cursor-pointer"
        >
          Potvrdi odgovor
        </button>
      ) : (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
          <div
            className={`flex-1 w-full p-3.5 rounded-xl font-semibold text-sm text-center sm:text-left ${
              izabrano === tacanIndex
                ? 'bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/60'
                : 'bg-rose-50 dark:bg-rose-950/30 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800/60'
            }`}
          >
            {izabrano === tacanIndex ? '✓ Tačan odgovor! Odlično.' : '✕ Nije tačno. Pokušaj ponovo.'}
          </div>
          {izabrano !== tacanIndex && (
            <button
              type="button"
              onClick={resetQuiz}
              className="px-4 py-3 rounded-xl text-xs font-bold bg-slate-100 dark:bg-zinc-800 hover:bg-slate-200 dark:hover:bg-zinc-700 text-slate-700 dark:text-zinc-200 transition-colors shrink-0 cursor-pointer"
            >
              Pokušaj opet
            </button>
          )}
        </div>
      )}
    </div>
  );
}
