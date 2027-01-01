// src/app/vezbaonica/page.js
'use client';

import { useState, useMemo, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { codingTasks, TASKS_BY_CATEGORY, TASK_CATEGORIES, TOTAL_TASKS_COUNT } from '@/config/tasks';
import CodePlayground from '@/components/CodePlayground';
import Link from 'next/link';

const DIFFICULTY_META = {
  Lako: {
    label: 'Lako',
    dot: 'bg-emerald-500',
    badge: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300 border-emerald-200 dark:border-emerald-500/30',
    pillActive: 'bg-emerald-600 text-white border-emerald-600',
    pillIdle: 'bg-emerald-50/70 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800/60 hover:bg-emerald-100 dark:hover:bg-emerald-950/60',
    sectionHeader: 'bg-emerald-50/80 dark:bg-emerald-950/30 border-emerald-200/80 dark:border-emerald-800/50 text-emerald-800 dark:text-emerald-300',
    itemBorder: 'border-l-emerald-500',
  },
  Srednje: {
    label: 'Srednje',
    dot: 'bg-amber-500',
    badge: 'bg-amber-100 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300 border-amber-200 dark:border-amber-500/30',
    pillActive: 'bg-amber-500 text-white border-amber-500',
    pillIdle: 'bg-amber-50/70 dark:bg-amber-950/30 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800/60 hover:bg-amber-100 dark:hover:bg-amber-950/60',
    sectionHeader: 'bg-amber-50/80 dark:bg-amber-950/30 border-amber-200/80 dark:border-amber-800/50 text-amber-800 dark:text-amber-300',
    itemBorder: 'border-l-amber-500',
  },
  Teško: {
    label: 'Teško',
    dot: 'bg-rose-500',
    badge: 'bg-rose-100 text-rose-800 dark:bg-rose-500/15 dark:text-rose-300 border-rose-200 dark:border-rose-500/30',
    pillActive: 'bg-rose-600 text-white border-rose-600',
    pillIdle: 'bg-rose-50/70 dark:bg-rose-950/30 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-800/60 hover:bg-rose-100 dark:hover:bg-rose-950/60',
    sectionHeader: 'bg-rose-50/80 dark:bg-rose-950/30 border-rose-200/80 dark:border-rose-800/50 text-rose-800 dark:text-rose-300',
    itemBorder: 'border-l-rose-500',
  },
};

const DIFFICULTY_ORDER = ['Lako', 'Srednje', 'Teško'];

function VezbaonicaSadrzaj() {
  const searchParams = useSearchParams();
  const taskIdFromUrl = searchParams.get('task');
  const activeTask = useMemo(
    () => codingTasks.find((t) => t.id === taskIdFromUrl) || TASKS_BY_CATEGORY.Python[0],
    [taskIdFromUrl]
  );

  const [manualCategory, setManualCategory] = useState(null);
  const selectedCategory = manualCategory || activeTask.category || 'Python';

  const [selectedDifficulty, setSelectedDifficulty] = useState('Sve');
  const [searchQuery, setSearchQuery] = useState('');
  const [collapsedGroups, setCollapsedGroups] = useState({});
  const [solutionTaskId, setSolutionTaskId] = useState(null);
  const [showTaskListMobile, setShowTaskListMobile] = useState(false);

  const showSolution = solutionTaskId === activeTask.id;
  const toggleSolution = () =>
    setSolutionTaskId((prev) => (prev === activeTask.id ? null : activeTask.id));

  const toggleGroup = (diff) =>
    setCollapsedGroups((prev) => ({ ...prev, [diff]: !prev[diff] }));

  const categoryTasks = useMemo(
    () => TASKS_BY_CATEGORY[selectedCategory] || [],
    [selectedCategory]
  );

  const filteredTasks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return categoryTasks.filter((t) => {
      if (selectedDifficulty !== 'Sve' && t.difficulty !== selectedDifficulty) return false;
      if (q && !t.title.toLowerCase().includes(q) && !t.description.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [categoryTasks, selectedDifficulty, searchQuery]);

  const groupedTasks = useMemo(() => {
    const groups = { Lako: [], Srednje: [], Teško: [] };
    filteredTasks.forEach((t) => {
      if (groups[t.difficulty]) groups[t.difficulty].push(t);
    });
    return groups;
  }, [filteredTasks]);

  const activeDiffStyle = DIFFICULTY_META[activeTask.difficulty] || DIFFICULTY_META.Srednje;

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
        className={`w-full lg:w-[410px] xl:w-[450px] border-slate-200 dark:border-zinc-800 flex flex-col bg-white dark:bg-zinc-900 shrink-0 ${
          showTaskListMobile ? 'h-full fixed inset-0 z-50' : 'h-auto lg:h-full border-b lg:border-b-0 lg:border-r'
        }`}
      >
        {/* Header */}
        <div className="px-4 py-3 border-b border-slate-200 dark:border-zinc-800 flex items-center justify-between bg-white dark:bg-zinc-900 shrink-0">
          <div>
            <Link
              href="/"
              className="text-[11px] font-semibold text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 inline-block transition-colors"
            >
              ← Nazad na lekcije
            </Link>
            <h1 className="text-base lg:text-lg font-extrabold text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
              <span>Laboratorija koda</span>
              <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-300">
                {TOTAL_TASKS_COUNT} zadataka
              </span>
            </h1>
          </div>

          <button
            type="button"
            onClick={() => setShowTaskListMobile(!showTaskListMobile)}
            className="lg:hidden px-3 py-1.5 bg-slate-100 dark:bg-zinc-800 rounded-lg text-slate-700 dark:text-zinc-200 text-xs font-bold cursor-pointer"
          >
            {showTaskListMobile ? 'Zatvori ✕' : `Zadaci (${filteredTasks.length})`}
          </button>
        </div>

        {/* Category + Difficulty Filters + Grouped Task List */}
        <div
          className={`${
            showTaskListMobile ? 'flex flex-1' : 'hidden lg:flex lg:max-h-[52%]'
          } flex-col p-3 border-b border-slate-200 dark:border-zinc-800 bg-slate-50/70 dark:bg-zinc-950/40 overflow-hidden shrink-0`}
        >
          {/* Category Pills */}
          <div className="flex flex-wrap gap-1 mb-2 shrink-0">
            {TASK_CATEGORIES.map((cat) => {
              const active = selectedCategory === cat.key;
              return (
                <button
                  key={cat.key}
                  type="button"
                  onClick={() => {
                    setManualCategory(cat.key);
                    setSearchQuery('');
                  }}
                  className={`px-2 py-1 rounded-md text-[10px] font-bold transition-colors cursor-pointer ${
                    active
                      ? 'bg-indigo-600 text-white shadow-xs'
                      : 'bg-white dark:bg-zinc-900 text-slate-600 dark:text-zinc-400 border border-slate-200 dark:border-zinc-800 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>

          {/* Color-coded Difficulty Filter Bar + Search */}
          <div className="flex items-center gap-1.5 mb-2 shrink-0">
            <button
              type="button"
              onClick={() => setSelectedDifficulty('Sve')}
              className={`px-2 py-1 rounded-md text-[10px] font-bold border transition-colors cursor-pointer ${
                selectedDifficulty === 'Sve'
                  ? 'bg-slate-800 dark:bg-zinc-100 text-white dark:text-zinc-900 border-slate-800 dark:border-zinc-100'
                  : 'bg-white dark:bg-zinc-900 text-slate-500 dark:text-zinc-400 border-slate-200 dark:border-zinc-800'
              }`}
            >
              Sve ({categoryTasks.length})
            </button>
            {DIFFICULTY_ORDER.map((diff) => {
              const meta = DIFFICULTY_META[diff];
              const count = categoryTasks.filter((t) => t.difficulty === diff).length;
              const isSelected = selectedDifficulty === diff;
              return (
                <button
                  key={diff}
                  type="button"
                  onClick={() => setSelectedDifficulty(diff)}
                  className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-[10px] font-bold border transition-colors cursor-pointer ${
                    isSelected ? meta.pillActive : meta.pillIdle
                  }`}
                >
                  <span className={`w-1.5 h-1.5 rounded-full ${isSelected ? 'bg-white' : meta.dot}`} />
                  <span>{meta.label} ({count})</span>
                </button>
              );
            })}
          </div>

          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={`Pretraži ${selectedCategory} zadatke...`}
            className="w-full px-2.5 py-1.5 mb-2 rounded-lg bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 text-xs text-slate-700 dark:text-zinc-200 placeholder:text-slate-400 focus:outline-none focus:border-indigo-500 shrink-0"
          />

          {/* Grouped Scrollable List */}
          <div className="flex-1 overflow-y-auto space-y-2.5 pr-0.5">
            {filteredTasks.length === 0 ? (
              <div className="text-center py-6 text-xs text-slate-400">
                Nema zadataka za zadati filter.
              </div>
            ) : (
              DIFFICULTY_ORDER.map((diff) => {
                const items = groupedTasks[diff];
                if (!items || items.length === 0) return null;
                const meta = DIFFICULTY_META[diff];
                const isCollapsed = Boolean(collapsedGroups[diff]);

                return (
                  <div key={diff} className="space-y-1">
                    <button
                      type="button"
                      onClick={() => toggleGroup(diff)}
                      className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg border text-[11px] font-bold transition-colors cursor-pointer ${meta.sectionHeader}`}
                    >
                      <span className="flex items-center gap-1.5">
                        <span className={`w-2 h-2 rounded-full ${meta.dot}`} />
                        <span>{meta.label}</span>
                        <span className="opacity-75 font-mono">({items.length})</span>
                      </span>
                      <span className="text-[10px]">{isCollapsed ? '▸' : '▾'}</span>
                    </button>

                    {!isCollapsed && (
                      <div className="space-y-1 pl-1">
                        {items.map((task) => {
                          const isSelected = activeTask.id === task.id;
                          return (
                            <Link
                              key={task.id}
                              href={`/vezbaonica?task=${task.id}`}
                              onClick={() => setShowTaskListMobile(false)}
                              className={`flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg border-l-[3px] text-xs transition-all ${
                                meta.itemBorder
                              } ${
                                isSelected
                                  ? 'bg-indigo-600 text-white font-semibold shadow-xs'
                                  : 'bg-white/70 dark:bg-zinc-900/60 text-slate-700 dark:text-zinc-300 hover:bg-slate-200/60 dark:hover:bg-zinc-800/80'
                              }`}
                            >
                              <span className="truncate">{task.title}</span>
                              <span
                                className={`shrink-0 text-[9px] font-mono uppercase px-1.5 py-0.5 rounded ${
                                  isSelected
                                    ? 'bg-white/20 text-white'
                                    : 'bg-slate-100 dark:bg-zinc-800 text-slate-500 dark:text-zinc-400'
                                }`}
                              >
                                {task.mode}
                              </span>
                            </Link>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Active Task Instructions & Solution */}
        <div className={`p-4 flex-1 overflow-y-auto ${showTaskListMobile ? 'hidden' : 'block'}`}>
          <div className="flex items-center justify-between gap-2 mb-2.5">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-zinc-500">
              {activeTask.category} • Uputstvo za rad
            </span>
            <span
              className={`inline-flex items-center gap-1.5 text-[11px] px-2.5 py-0.5 rounded-full font-bold border ${activeDiffStyle.badge}`}
            >
              <span className={`w-1.5 h-1.5 rounded-full ${activeDiffStyle.dot}`} />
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
            <div className="mt-5 pt-4 border-t border-slate-200 dark:border-zinc-800">
              <button
                type="button"
                onClick={toggleSolution}
                className="inline-flex items-center gap-2 text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
              >
                <span>{showSolution ? 'Sakrij rešenje' : 'Zablokirao si? Pogledaj rešenje'}</span>
                <span>{showSolution ? '↑' : '↓'}</span>
              </button>

              {showSolution && (
                <div className="mt-3 space-y-3 animate-fadeIn">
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
