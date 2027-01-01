// src/components/teacher/ClassAccessTab.jsx
'use client';

import { useState, useEffect } from 'react';

const ALL_CATEGORIES = [
  { key: 'Primena', title: 'Primena računara (I razred)' },
  { key: 'Frontend', title: 'Veb Programiranje (HTML/CSS/JS/PHP)' },
  { key: 'Paradigme', title: 'Programske paradigme (PROLOG/Haskell/AI)' },
  { key: 'Java', title: 'OOP (Java)' },
  { key: 'SQL', title: 'Baze Podataka (SQL)' },
  { key: 'Python', title: 'Python i Algoritmi' },
  { key: 'C', title: 'C i C# Osnove' },
  { key: 'Git', title: 'Git i GitHub' },
];

export default function ClassAccessTab() {
  const [permissions, setPermissions] = useState([]);
  const [detectedClasses, setDetectedClasses] = useState([]);
  const [allLessons, setAllLessons] = useState([]);

  const [className, setClassName] = useState('');
  const [allowedCategories, setAllowedCategories] = useState([]);
  const [allowedLessons, setAllowedLessons] = useState([]);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');

  const loadData = async () => {
    const [clsRes, lesRes] = await Promise.all([
      fetch('/api/teacher/classes'),
      fetch('/api/lessons?all=1'),
    ]);
    const [clsData, lesData] = await Promise.all([clsRes.json(), lesRes.json()]);
    if (clsRes.ok) {
      setPermissions(clsData.permissions || []);
      setDetectedClasses(clsData.detectedClasses || []);
    }
    if (lesRes.ok) {
      setAllLessons(lesData.lessons || []);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const allClassNames = Array.from(
    new Set([
      ...permissions.map((p) => p.class_name),
      ...detectedClasses,
    ])
  ).sort();

  const selectClass = (name) => {
    setClassName(name);
    setMsg('');
    const existing = permissions.find((p) => p.class_name.toUpperCase() === name.toUpperCase());
    if (existing) {
      setAllowedCategories(Array.isArray(existing.allowed_categories) ? existing.allowed_categories : []);
      setAllowedLessons(Array.isArray(existing.allowed_lessons) ? existing.allowed_lessons : []);
    } else {
      setAllowedCategories([]);
      setAllowedLessons([]);
    }
  };

  const toggleCategory = (catKey) => {
    setAllowedCategories((prev) =>
      prev.includes(catKey) ? prev.filter((c) => c !== catKey) : [...prev, catKey]
    );
  };

  const toggleLesson = (slug) => {
    setAllowedLessons((prev) =>
      prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug]
    );
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!className.trim()) return;
    setSaving(true);
    setMsg('');
    try {
      const res = await fetch('/api/teacher/classes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          className: className.trim().toUpperCase(),
          allowedCategories,
          allowedLessons,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMsg(`Greška: ${data.error}`);
      } else {
        setMsg(`✓ Pristup za odeljenje ${data.permission.class_name} je sačuvan!`);
        await loadData();
      }
    } finally {
      setSaving(false);
    }
  };

  const handleResetClass = async () => {
    if (!className.trim()) return;
    await fetch(`/api/teacher/classes?className=${encodeURIComponent(className.trim())}`, {
      method: 'DELETE',
    });
    setAllowedCategories([]);
    setAllowedLessons([]);
    setMsg(`Pravilo za ${className.toUpperCase()} je obrisano (odeljenje sada vidi sve objavljene lekcije).`);
    await loadData();
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Left: List of classes */}
      <div className="lg:col-span-4 bg-white dark:bg-zinc-900/80 border border-slate-200 dark:border-zinc-800 rounded-2xl p-4 space-y-3">
        <div className="text-xs font-bold uppercase tracking-wider text-slate-400">
          Odeljenja ({allClassNames.length})
        </div>
        <p className="text-xs text-slate-500 dark:text-zinc-400">
          Izaberi odeljenje ili upiši novo (npr. <b>I-1</b>, <b>III-2</b>) i odredi koje oblasti ili lekcije su mu otključane.
        </p>

        <div className="space-y-1.5">
          {allClassNames.length === 0 ? (
            <div className="text-xs text-slate-400 italic py-2">
              Još nema definisanih odeljenja. Upiši naziv odeljenja sa desne strane.
            </div>
          ) : (
            allClassNames.map((cls) => {
              const rule = permissions.find((p) => p.class_name.toUpperCase() === cls.toUpperCase());
              const isSelected = className.toUpperCase() === cls.toUpperCase();
              return (
                <button
                  key={cls}
                  type="button"
                  onClick={() => selectClass(cls)}
                  className={`w-full text-left px-3.5 py-2.5 rounded-xl text-xs transition-all flex items-center justify-between cursor-pointer ${
                    isSelected
                      ? 'bg-indigo-600 text-white font-bold'
                      : 'bg-slate-50 dark:bg-zinc-950/60 hover:bg-slate-100 dark:hover:bg-zinc-800 text-slate-700 dark:text-zinc-200 border border-slate-200/70 dark:border-zinc-800'
                  }`}
                >
                  <span className="font-mono font-bold">Odeljenje {cls}</span>
                  <span className={`text-[10px] ${isSelected ? 'text-indigo-200' : 'text-slate-400'}`}>
                    {rule
                      ? `${(rule.allowed_categories || []).length} obl. / ${(rule.allowed_lessons || []).length} lek.`
                      : 'Sve otključano'}
                  </span>
                </button>
              );
            })
          )}
        </div>
      </div>

      {/* Right: Permissions Configurator */}
      <form
        onSubmit={handleSave}
        className="lg:col-span-8 bg-white dark:bg-zinc-900/80 border border-slate-200 dark:border-zinc-800 rounded-2xl p-6 space-y-6"
      >
        <div>
          <label className="block text-xs font-bold text-slate-600 dark:text-zinc-300 mb-1.5">
            Naziv odeljenja
          </label>
          <input
            type="text"
            required
            value={className}
            onChange={(e) => setClassName(e.target.value.toUpperCase())}
            placeholder="npr. III-2 ili I-1"
            className="w-full sm:w-64 px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 text-sm font-mono font-bold"
          />
        </div>

        {/* 1. Whole Subject / Language Toggles */}
        <div>
          <div className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 mb-2">
            1. Otključaj cele oblasti / programske jezike
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {ALL_CATEGORIES.map((cat) => {
              const checked = allowedCategories.includes(cat.key);
              return (
                <label
                  key={cat.key}
                  className={`flex items-center gap-3 p-3 rounded-xl border text-sm font-semibold cursor-pointer transition-all ${
                    checked
                      ? 'bg-indigo-50 dark:bg-indigo-950/40 border-indigo-400 dark:border-indigo-500 text-indigo-900 dark:text-white'
                      : 'bg-slate-50/70 dark:bg-zinc-950/50 border-slate-200 dark:border-zinc-800 text-slate-600 dark:text-zinc-300'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleCategory(cat.key)}
                  />
                  <span>{cat.title}</span>
                </label>
              );
            })}
          </div>
        </div>

        {/* 2. Fine-grained per-lesson toggles */}
        <div>
          <div className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">
            2. Ili otključaj pojedinačne lekcije (opciono)
          </div>
          <p className="text-xs text-slate-500 dark:text-zinc-400 mb-3">
            Ako ne želiš celu oblast odjednom, označi samo konkretne lekcije koje trenutno radite na času.
          </p>

          <div className="max-h-60 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 gap-2 pr-1">
            {allLessons.map((l) => {
              const includedViaCat = allowedCategories.includes(l.category);
              const checked = includedViaCat || allowedLessons.includes(l.slug);
              return (
                <label
                  key={l.slug}
                  className={`flex items-center gap-2.5 px-3 py-2 rounded-lg border text-xs cursor-pointer ${
                    checked
                      ? 'bg-emerald-50/70 dark:bg-emerald-950/30 border-emerald-300 dark:border-emerald-700/60 text-emerald-900 dark:text-emerald-200'
                      : 'bg-slate-50/50 dark:bg-zinc-950/40 border-slate-200 dark:border-zinc-800 text-slate-600 dark:text-zinc-400'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    disabled={includedViaCat}
                    onChange={() => toggleLesson(l.slug)}
                  />
                  <span className="truncate">
                    <b>{l.category}:</b> {l.title}
                  </span>
                </label>
              );
            })}
          </div>
        </div>

        {msg && (
          <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-300 text-xs font-semibold">
            {msg}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-200 dark:border-zinc-800">
          {className && (
            <button
              type="button"
              onClick={handleResetClass}
              className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-zinc-800 text-xs font-bold text-slate-600 dark:text-zinc-300 hover:text-rose-500 cursor-pointer"
            >
              Otključaj sve (obriši pravilo)
            </button>
          )}
          <button
            type="submit"
            disabled={saving}
            className="ml-auto px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold cursor-pointer"
          >
            {saving ? 'Čuvanje...' : 'Sačuvaj pristup za odeljenje'}
          </button>
        </div>
      </form>
    </div>
  );
}
