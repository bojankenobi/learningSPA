// src/app/vezbaonica/page.js
'use client';

import { useState, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { codingTasks } from '@/config/tasks';
import CodePlayground from '@/components/CodePlayground';
import Link from 'next/link';

const CATEGORIES = ['Sve', 'Veb Razvoj', 'JavaScript', 'PHP', 'Python', 'Java', 'SQL', 'C / C#', 'Paradigme'];

function VezbaonicaSadrzaj() {
  const searchParams = useSearchParams();
  const taskIdFromUrl = searchParams.get('task');
  const activeTask = codingTasks.find((t) => t.id === taskIdFromUrl) || codingTasks[0];

  const [selectedCategory, setSelectedCategory] = useState('Sve');
  const [solutionTaskId, setSolutionTaskId] = useState(null);
  const [showTaskListMobile, setShowTaskListMobile] = useState(false);

  const showSolution = solutionTaskId === activeTask.id;
  const toggleSolution = () =>
    setSolutionTaskId((prev) => (prev === activeTask.id ? null : activeTask.id));

  const visibleTasks =
    selectedCategory === 'Sve'
      ? codingTasks
      : codingTasks.filter((t) => t.category === selectedCategory);

  const handleSubmitHomework = async ({ taskId, taskTitle, language, code }) => {
    try {
      const res = await fetch('/api/homework', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ taskId, taskTitle, language, code }),
      });
      const data = await res.json();
      if (!res.ok) {
        return {
          ok: false,
          message:
            res.status === 401
              ? 'Prijavi se na svoj učenički nalog (/prijava) da bi predao domaći.'
              : data.error || 'Greška pri predaji domaćeg.',
        };
      }
      return {
        ok: true,
        message: '✓ Domaći zadatak je uspešno predat profesoru na pregled i ocenjivanje!',
      };
    } catch {
      return { ok: false, message: 'Mrežna greška pri predaji domaćeg.' };
    }
  };

  return (
    <div className="flex flex-col lg:flex-row h-[calc(100vh-64px)] w-full bg-slate-50 dark:bg-zinc-950 overflow-hidden">
      {/* LEFT PANEL */}
      <div
        className={`w-full lg:w-[390px] xl:w-[430px] border-slate-200 dark:border-zinc-800 flex flex-col bg-white dark:bg-zinc-900 shrink-0 ${
          showTaskListMobile ? 'h-full fixed inset-0 z-50' : 'h-auto lg:h-full border-b lg:border-b-0 lg:border-r'
        }`}
      >
        <div className="px-4 py-3 border-b border-slate-200 dark:border-zinc-800 flex items-center justify-between bg-white dark:bg-zinc-900 shrink-0">
          <div>
            <Link
              href="/"
              className="text-[11px] font-semibold text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 inline-block transition-colors"
            >
              ← Nazad na lekcije
            </Link>
            <h1 className="text-base lg:text-lg font-extrabold text-slate-900 dark:text-white tracking-tight">
              Laboratorija koda
            </h1>
          </div>

          <button
            type="button"
            onClick={() => setShowTaskListMobile(!showTaskListMobile)}
            className="lg:hidden px-3 py-1.5 bg-slate-100 dark:bg-zinc-800 rounded-lg text-slate-700 dark:text-zinc-200 text-xs font-bold cursor-pointer"
          >
            {showTaskListMobile ? 'Zatvori ✕' : `Zadaci (${visibleTasks.length})`}
          </button>
        </div>

        {/* Category Filter + Task List */}
        <div
          className={`${
            showTaskListMobile ? 'flex flex-1' : 'hidden lg:flex lg:max-h-[42%]'
          } flex-col p-3 border-b border-slate-200 dark:border-zinc-800 bg-slate-50/70 dark:bg-zinc-950/40 overflow-y-auto shrink-0`}
        >
          <div className="flex flex-wrap gap-1 mb-3">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-2 py-1 rounded-md text-[10px] font-bold transition-colors cursor-pointer ${
                  selectedCategory === cat
                    ? 'bg-indigo-600 text-white'
                    : 'bg-white dark:bg-zinc-900 text-slate-500 dark:text-zinc-400 border border-slate-200 dark:border-zinc-800 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="space-y-1">
            {visibleTasks.map((task) => {
              const isSelected = activeTask.id === task.id;
              return (
                <Link
                  key={task.id}
                  href={`/vezbaonica?task=${task.id}`}
                  onClick={() => setShowTaskListMobile(false)}
                  className={`flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-sm transition-all ${
                    isSelected
                      ? 'bg-indigo-600 text-white font-semibold shadow-sm shadow-indigo-500/20'
                      : 'text-slate-600 dark:text-zinc-400 hover:bg-slate-200/60 dark:hover:bg-zinc-800/70 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="truncate font-semibold text-xs sm:text-sm">{task.title}</div>
                    <div
                      className={`text-[10px] uppercase tracking-wide ${
                        isSelected ? 'text-indigo-200' : 'text-slate-400 dark:text-zinc-500'
                      }`}
                    >
                      {task.category} • {task.difficulty}
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>

        {/* Active Task Instructions & Solution */}
        <div className={`p-4 flex-1 overflow-y-auto ${showTaskListMobile ? 'hidden' : 'block'}`}>
          <div className="flex items-center justify-between gap-2 mb-3">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-zinc-500">
              Uputstvo za rad
            </span>
            <span className="text-[11px] px-2.5 py-0.5 bg-amber-100 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300 rounded-full font-semibold">
              {activeTask.difficulty}
            </span>
          </div>

          <h2 className="text-base font-bold text-slate-900 dark:text-white mb-2">
            {activeTask.title}
          </h2>

          <div className="text-sm text-slate-600 dark:text-zinc-300 leading-relaxed whitespace-pre-line">
            {activeTask.description}
          </div>

          {activeTask.solution && (
            <div className="mt-6 pt-5 border-t border-slate-200 dark:border-zinc-800">
              <button
                type="button"
                onClick={toggleSolution}
                className="inline-flex items-center gap-2 text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
              >
                <span>{showSolution ? 'Sakrij rešenje' : 'Zablokirao si? Pogledaj rešenje'}</span>
                <span>{showSolution ? '↑' : '↓'}</span>
              </button>

              {showSolution && (
                <div className="mt-4 space-y-3 animate-fadeIn">
                  {activeTask.solution.code && (
                    <pre className="bg-zinc-950 text-emerald-200 p-3 rounded-lg text-xs font-mono overflow-x-auto border border-zinc-800">
                      {activeTask.solution.code}
                    </pre>
                  )}
                  {activeTask.solution.html && (
                    <div>
                      <div className="text-[10px] font-mono font-bold text-orange-500 uppercase mb-1">HTML</div>
                      <pre className="bg-zinc-950 text-zinc-200 p-3 rounded-lg text-xs font-mono overflow-x-auto border border-zinc-800">
                        {activeTask.solution.html}
                      </pre>
                    </div>
                  )}
                  {activeTask.solution.css && (
                    <div>
                      <div className="text-[10px] font-mono font-bold text-sky-400 uppercase mb-1">CSS</div>
                      <pre className="bg-zinc-950 text-sky-200 p-3 rounded-lg text-xs font-mono overflow-x-auto border border-zinc-800">
                        {activeTask.solution.css}
                      </pre>
                    </div>
                  )}
                  {activeTask.solution.js && (
                    <div>
                      <div className="text-[10px] font-mono font-bold text-amber-400 uppercase mb-1">JavaScript</div>
                      <pre className="bg-zinc-950 text-amber-200 p-3 rounded-lg text-xs font-mono overflow-x-auto border border-zinc-800">
                        {activeTask.solution.js}
                      </pre>
                    </div>
                  )}
                  {activeTask.solution.explanation && (
                    <div className="p-3 bg-indigo-50/70 dark:bg-indigo-950/30 border-l-2 border-indigo-500 rounded-r-lg text-xs text-slate-700 dark:text-zinc-300 leading-relaxed">
                      <span className="font-bold text-indigo-700 dark:text-indigo-300 block mb-1">Objašnjenje</span>
                      {activeTask.solution.explanation}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* RIGHT PANEL */}
      <div className={`flex-1 flex flex-col min-w-0 h-full ${showTaskListMobile ? 'hidden lg:flex' : 'flex'}`}>
        <div className="flex-1 overflow-hidden" key={activeTask.id}>
          <CodePlayground
            mode={activeTask.mode || 'web'}
            initialHtml={activeTask.initialHtml}
            initialCss={activeTask.initialCss}
            initialJs={activeTask.initialJs}
            initialCode={activeTask.initialCode}
            taskId={activeTask.id}
            taskTitle={activeTask.title}
            onSubmitHomework={handleSubmitHomework}
          />
        </div>
      </div>
    </div>
  );
}

export default function VezbaonicaPage() {
  return (
    <Suspense fallback={<div className="p-10 text-center text-sm text-slate-400">Učitavanje laboratorije...</div>}>
      <VezbaonicaSadrzaj />
    </Suspense>
  );
}
