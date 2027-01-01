// src/components/teacher/LessonEditorTab.jsx
'use client';

import { useState, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

const CATEGORIES = [
  { key: 'Primena', title: 'Primena računara (I razred)' },
  { key: 'Frontend', title: 'Veb Razvoj' },
  { key: 'Paradigme', title: 'Programske paradigme (IV razred)' },
  { key: 'Java', title: 'OOP (Java)' },
  { key: 'SQL', title: 'Baze Podataka (SQL)' },
  { key: 'Python', title: 'Python i Algoritmi' },
  { key: 'C', title: 'C i C# Osnove' },
  { key: 'Git', title: 'Git i GitHub' },
];

const EMPTY_FORM = {
  slug: '',
  title: '',
  category: 'Python',
  order_index: 25,
  published: true,
  content_md: '# Naslov lekcije\n\nOvde napiši objašnjenje gradiva.\n\n```python\nprint("Zdravo!")\n```',
  quizzes: [],
};

export default function LessonEditorTab() {
  const [lessons, setLessons] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [previewMode, setPreviewMode] = useState(false);
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');

  const loadList = async () => {
    const res = await fetch('/api/lessons?all=1');
    const data = await res.json();
    if (res.ok) setLessons(data.lessons || []);
  };

  useEffect(() => {
    loadList();
  }, []);

  const selectLesson = async (slug) => {
    setStatusMsg('');
    const res = await fetch(`/api/lessons/${slug}`);
    const data = await res.json();
    if (res.ok && data.lesson) {
      setForm({
        slug: data.lesson.slug,
        title: data.lesson.title,
        category: data.lesson.category,
        order_index: data.lesson.order_index ?? 100,
        published: data.lesson.published !== false,
        content_md: data.lesson.content_md || '',
        quizzes: Array.isArray(data.lesson.quizzes) ? data.lesson.quizzes : [],
        sql_exercise: data.lesson.sql_exercise || null,
        code_exercise: data.lesson.code_exercise || null,
        has_html_preview: Boolean(data.lesson.has_html_preview),
      });
    }
  };

  const insertSnippet = (snippet) => {
    setForm((prev) => ({ ...prev, content_md: `${prev.content_md}\n${snippet}` }));
  };

  const addQuiz = () => {
    setForm((prev) => ({
      ...prev,
      quizzes: [
        ...prev.quizzes,
        { pitanje: 'Novo pitanje?', opcije: 'Odgovor A|Odgovor B|Odgovor C|Odgovor D', tacanOdgovorIndex: 0 },
      ],
    }));
  };

  const updateQuiz = (idx, field, value) => {
    setForm((prev) => {
      const next = [...prev.quizzes];
      next[idx] = { ...next[idx], [field]: value };
      return { ...prev, quizzes: next };
    });
  };

  const removeQuiz = (idx) => {
    setForm((prev) => ({ ...prev, quizzes: prev.quizzes.filter((_, i) => i !== idx) }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setStatusMsg('');
    try {
      const catObj = CATEGORIES.find((c) => c.key === form.category);
      const res = await fetch('/api/lessons', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          category_title: catObj?.title || form.category,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatusMsg(`Greška: ${data.error}`);
      } else {
        setStatusMsg('✓ Lekcija je sačuvana u NeonDB i odmah je vidljiva učenicima!');
        setForm((prev) => ({ ...prev, slug: data.lesson.slug }));
        await loadList();
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!form.slug || !confirm(`Obrisati lekciju "${form.title}"?`)) return;
    const res = await fetch(`/api/lessons/${form.slug}`, { method: 'DELETE' });
    if (res.ok) {
      setForm(EMPTY_FORM);
      setStatusMsg('Lekcija je obrisana.');
      await loadList();
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Left: Lessons list */}
      <div className="lg:col-span-4 bg-white dark:bg-zinc-900/80 border border-slate-200 dark:border-zinc-800 rounded-2xl p-4 flex flex-col max-h-[75vh]">
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Sve lekcije ({lessons.length})
          </span>
          <button
            type="button"
            onClick={() => {
              setForm(EMPTY_FORM);
              setStatusMsg('');
            }}
            className="px-3 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold cursor-pointer"
          >
            + Nova lekcija
          </button>
        </div>

        <div className="flex-1 overflow-y-auto space-y-1">
          {lessons.map((l) => (
            <button
              key={l.slug}
              type="button"
              onClick={() => selectLesson(l.slug)}
              className={`w-full text-left px-3 py-2 rounded-xl text-xs transition-colors cursor-pointer ${
                form.slug === l.slug
                  ? 'bg-indigo-600 text-white font-semibold'
                  : 'hover:bg-slate-100 dark:hover:bg-zinc-800 text-slate-700 dark:text-zinc-300'
              }`}
            >
              <div className="truncate font-bold">{l.title}</div>
              <div className={`text-[10px] ${form.slug === l.slug ? 'text-indigo-200' : 'text-slate-400'}`}>
                {l.category_title} {!l.published && '• SKRIVENA'}
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Right: Markdown Editor */}
      <form
        onSubmit={handleSave}
        className="lg:col-span-8 bg-white dark:bg-zinc-900/80 border border-slate-200 dark:border-zinc-800 rounded-2xl p-5 space-y-4"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-bold text-slate-600 dark:text-zinc-300 mb-1">Naslov lekcije</label>
            <input
              type="text"
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="npr. 5. Rekurzija u Python-u"
              className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-600 dark:text-zinc-300 mb-1">Predmet</label>
            <select
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 text-sm"
            >
              {CATEGORIES.map((c) => (
                <option key={c.key} value={c.key}>
                  {c.title}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 items-center">
          <div>
            <label className="block text-xs font-bold text-slate-600 dark:text-zinc-300 mb-1">URL slug</label>
            <input
              type="text"
              value={form.slug}
              onChange={(e) => setForm({ ...form, slug: e.target.value })}
              placeholder="auto-generiše se"
              className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 text-xs font-mono"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-600 dark:text-zinc-300 mb-1">Redosled</label>
            <input
              type="number"
              value={form.order_index}
              onChange={(e) => setForm({ ...form, order_index: Number(e.target.value) })}
              className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 text-xs font-mono"
            />
          </div>
          <label className="flex items-center gap-2 text-xs font-bold text-slate-700 dark:text-zinc-200 mt-4 cursor-pointer">
            <input
              type="checkbox"
              checked={form.published}
              onChange={(e) => setForm({ ...form, published: e.target.checked })}
            />
            Vidljiva učenicima
          </label>
        </div>

        {/* Markdown Toolbar */}
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
            <div className="flex flex-wrap gap-1.5">
              <button type="button" onClick={() => insertSnippet('## Podnaslov')} className="px-2 py-1 text-[11px] font-mono rounded bg-slate-100 dark:bg-zinc-800 cursor-pointer">H2</button>
              <button type="button" onClick={() => insertSnippet('**podebljan tekst**')} className="px-2 py-1 text-[11px] font-mono rounded bg-slate-100 dark:bg-zinc-800 cursor-pointer">Bold</button>
              <button type="button" onClick={() => insertSnippet('```python\n# kod ovde\n```')} className="px-2 py-1 text-[11px] font-mono rounded bg-slate-100 dark:bg-zinc-800 cursor-pointer">Blok koda</button>
              <button type="button" onClick={() => insertSnippet('- Stavka 1\n- Stavka 2')} className="px-2 py-1 text-[11px] font-mono rounded bg-slate-100 dark:bg-zinc-800 cursor-pointer">Lista</button>
            </div>
            <button
              type="button"
              onClick={() => setPreviewMode((p) => !p)}
              className="px-3 py-1 rounded-lg text-xs font-bold bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-300 cursor-pointer"
            >
              {previewMode ? 'Nazad na pisanje' : 'Pregled uživo'}
            </button>
          </div>

          {previewMode ? (
            <div className="p-4 rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-950 min-h-[260px] prose prose-sm prose-slate dark:prose-invert max-w-none">
              <ReactMarkdown remarkPlugins={[remarkGfm]}>{form.content_md}</ReactMarkdown>
            </div>
          ) : (
            <textarea
              rows="11"
              value={form.content_md}
              onChange={(e) => setForm({ ...form, content_md: e.target.value })}
              className="w-full p-3.5 rounded-xl bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 font-mono text-xs sm:text-sm leading-relaxed focus:outline-none focus:border-indigo-500"
            />
          )}
        </div>

        {/* Structured Quiz Builder */}
        <div className="pt-3 border-t border-slate-200 dark:border-zinc-800">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-slate-600 dark:text-zinc-300">
              Kviz pitanja uz lekciju ({form.quizzes.length})
            </span>
            <button
              type="button"
              onClick={addQuiz}
              className="text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
            >
              + Dodaj pitanje
            </button>
          </div>

          <div className="space-y-3">
            {form.quizzes.map((q, idx) => (
              <div key={idx} className="p-3 rounded-xl bg-slate-50 dark:bg-zinc-950/60 border border-slate-200 dark:border-zinc-800 space-y-2">
                <div className="flex justify-between gap-2">
                  <input
                    type="text"
                    value={q.pitanje}
                    onChange={(e) => updateQuiz(idx, 'pitanje', e.target.value)}
                    placeholder="Tekst pitanja..."
                    className="flex-1 px-2.5 py-1.5 rounded-lg bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 text-xs"
                  />
                  <button type="button" onClick={() => removeQuiz(idx)} className="text-xs text-rose-500 font-bold cursor-pointer">✕</button>
                </div>
                <input
                  type="text"
                  value={q.opcije}
                  onChange={(e) => updateQuiz(idx, 'opcije', e.target.value)}
                  placeholder="Opcije odvojene sa | (npr. A|B|C|D)"
                  className="w-full px-2.5 py-1.5 rounded-lg bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 text-xs font-mono"
                />
                <div className="flex items-center gap-2 text-xs">
                  <span className="text-slate-500">Tačan odgovor (indeks od 0):</span>
                  <input
                    type="number"
                    min="0"
                    max="5"
                    value={q.tacanOdgovorIndex}
                    onChange={(e) => updateQuiz(idx, 'tacanOdgovorIndex', Number(e.target.value))}
                    className="w-16 px-2 py-1 rounded bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 text-xs font-mono"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {statusMsg && (
          <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-300 text-xs font-semibold">
            {statusMsg}
          </div>
        )}

        <div className="flex items-center justify-between pt-2">
          {form.slug ? (
            <button
              type="button"
              onClick={handleDelete}
              className="px-4 py-2 rounded-xl bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 text-xs font-bold cursor-pointer"
            >
              Obriši lekciju
            </button>
          ) : (
            <div />
          )}

          <button
            type="submit"
            disabled={saving}
            className="px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold cursor-pointer"
          >
            {saving ? 'Čuvanje...' : 'Sačuvaj lekciju u NeonDB'}
          </button>
        </div>
      </form>
    </div>
  );
}
