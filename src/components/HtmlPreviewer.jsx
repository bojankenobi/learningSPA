// src/components/HtmlPreviewer.jsx
'use client';

import React, { useState } from 'react';

export default function HtmlPreviewer({ pocetniKod }) {
  const defaultCode = `<style>
  body { font-family: system-ui, sans-serif; text-align: center; padding: 24px; color: #0f172a; }
  .dugme { background: #4f46e5; color: white; padding: 10px 20px; border-radius: 10px; border: none; font-weight: 600; cursor: pointer; }
</style>

<h2>Zdravo, svete!</h2>
<p>Ovo je tvoj prvi veb sajt.</p>
<button class="dugme">Klikni me</button>`;

  const [code, setCode] = useState(pocetniKod || defaultCode);

  return (
    <div className="not-prose my-8 p-4 bg-white dark:bg-zinc-900/80 rounded-2xl border border-slate-200 dark:border-zinc-800 shadow-xs">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="flex flex-col h-80 rounded-xl overflow-hidden border border-zinc-800">
          <div className="bg-zinc-900 px-4 py-2 flex justify-between items-center border-b border-zinc-800">
            <span className="text-xs font-mono font-bold text-zinc-300 uppercase tracking-wider">index.html</span>
            <button
              type="button"
              onClick={() => setCode(pocetniKod || defaultCode)}
              className="text-[11px] font-mono text-zinc-400 hover:text-white cursor-pointer"
            >
              Reset
            </button>
          </div>
          <textarea
            value={code}
            onChange={(e) => setCode(e.target.value)}
            className="flex-1 w-full bg-zinc-950 text-zinc-100 font-mono text-sm p-4 focus:outline-none resize-none"
            spellCheck="false"
            placeholder="Kucaj HTML kod ovde..."
          />
        </div>

        <div className="flex flex-col h-80 rounded-xl overflow-hidden border border-slate-200 dark:border-zinc-800 bg-white">
          <div className="bg-slate-100 dark:bg-zinc-900 px-4 py-2 flex items-center justify-between border-b border-slate-200 dark:border-zinc-800">
            <span className="text-xs font-mono font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider">
              Rezultat uživo
            </span>
          </div>
          <div className="flex-1 w-full relative bg-white">
            <iframe
              srcDoc={code}
              title="HTML Prikaz"
              className="absolute inset-0 w-full h-full border-none"
              sandbox="allow-scripts"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
