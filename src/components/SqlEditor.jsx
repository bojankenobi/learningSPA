// src/components/SqlEditor.jsx
'use client';

import React, { useState } from 'react';

export default function SqlEditor({ ocekivaniUpit, porukaUspesno }) {
  const [query, setQuery] = useState('');
  const [rezultat, setRezultat] = useState(null);
  const [greska, setGreska] = useState(false);

  const izvrsiUpit = () => {
    if (!query.trim()) return;
    const cistUpit = query.trim().toLowerCase().replace(/\s+/g, ' ');
    const tacanUpit = (ocekivaniUpit || '').toLowerCase().replace(/\s+/g, ' ');

    if (cistUpit === tacanUpit || cistUpit === tacanUpit + ';') {
      setRezultat(porukaUspesno || 'Upit je uspešno izvršen!');
      setGreska(false);
    } else {
      setRezultat('Greška u sintaksi ili netačan upit. Proveri nazive kolona i tabele.');
      setGreska(true);
    }
  };

  return (
    <div className="not-prose my-8 bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 rounded-2xl shadow-xs overflow-hidden animate-fadeIn">
      <div className="bg-slate-50 dark:bg-zinc-900 px-4 py-2.5 border-b border-slate-200 dark:border-zinc-800 flex items-center justify-between">
        <span className="inline-flex items-center gap-2 text-xs font-mono font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider">
          <span className="w-2 h-2 rounded-full bg-emerald-500" />
          SQL Simulator
        </span>
      </div>
      <div className="p-4 bg-zinc-950">
        <textarea
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="SELECT * FROM ..."
          className="w-full bg-transparent text-emerald-200 font-mono text-sm outline-none min-h-[96px] resize-none placeholder:text-zinc-600"
          spellCheck="false"
        />
      </div>
      <div className="p-4 bg-slate-50 dark:bg-zinc-900/80 border-t border-slate-200 dark:border-zinc-800 flex flex-col sm:flex-row items-center gap-3">
        <button
          type="button"
          onClick={izvrsiUpit}
          className="w-full sm:w-auto bg-emerald-600 hover:bg-emerald-500 text-white px-5 py-2.5 rounded-xl text-sm font-semibold transition-colors cursor-pointer"
        >
          Izvrši upit
        </button>
        {rezultat && (
          <div
            className={`flex-1 w-full p-3 rounded-xl text-sm font-medium ${
              greska
                ? 'bg-rose-50 dark:bg-rose-950/30 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800/60'
                : 'bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/60'
            }`}
          >
            {rezultat}
          </div>
        )}
      </div>
    </div>
  );
}
