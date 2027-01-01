// src/components/teacher/TestsManagerTab.jsx
'use client';

import { useState, useEffect } from 'react';

const EMPTY_QUESTION = () => ({
  question: '',
  options: ['', '', '', ''],
  correctIndex: 0,
  points: 2,
});

export default function TestsManagerTab() {
  const [tests, setTests] = useState([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [targetClass, setTargetClass] = useState('SVA');
  const [durationMinutes, setDurationMinutes] = useState(20);
  const [accessPin, setAccessPin] = useState('');
  const [questions, setQuestions] = useState([EMPTY_QUESTION()]);
  const [creating, setCreating] = useState(false);
  const [msg, setMsg] = useState('');

  const [resultsModal, setResultsModal] = useState(null);

  const loadTests = async () => {
    const res = await fetch('/api/tests');
    const data = await res.json();
    if (res.ok) setTests(data.tests || []);
  };

  useEffect(() => {
    loadTests();
  }, []);

  const updateQuestion = (qIdx, field, val) => {
    setQuestions((prev) => {
      const next = [...prev];
      next[qIdx] = { ...next[qIdx], [field]: val };
      return next;
    });
  };

  const updateOption = (qIdx, oIdx, val) => {
    setQuestions((prev) => {
      const next = [...prev];
      const opts = [...next[qIdx].options];
      opts[oIdx] = val;
      next[qIdx] = { ...next[qIdx], options: opts };
      return next;
    });
  };

  const handleCreateTest = async (e) => {
    e.preventDefault();
    setCreating(true);
    setMsg('');
    try {
      const validQuestions = questions.filter((q) => q.question.trim() && q.options.some((o) => o.trim()));
      const res = await fetch('/api/tests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          description,
          targetClass,
          durationMinutes: Number(durationMinutes),
          accessPin,
          isActive: false,
          questions: validQuestions,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMsg(`Greška: ${data.error}`);
      } else {
        setTitle('');
        setDescription('');
        setAccessPin('');
        setQuestions([EMPTY_QUESTION()]);
        setMsg('✓ Test je kreiran! Klikni "Aktiviraj" kad počne čas.');
        await loadTests();
      }
    } finally {
      setCreating(false);
    }
  };

  const toggleActive = async (test) => {
    await fetch(`/api/tests/${test.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ isActive: !test.is_active }),
    });
    await loadTests();
  };

  const deleteTest = async (id) => {
    if (!confirm('Obrisati test i sve njegove rezultate?')) return;
    await fetch(`/api/tests/${id}`, { method: 'DELETE' });
    await loadTests();
  };

  const openResults = async (testId) => {
    const res = await fetch(`/api/tests/${testId}`);
    const data = await res.json();
    if (res.ok) setResultsModal(data);
  };

  const exportTestCsv = () => {
    if (!resultsModal) return;
    const header = ['Učenik', 'Odeljenje', 'Email', 'Bodovi', 'Maksimum', 'Procenat', 'Predlog ocene', 'Vreme predaje'];
    const rows = (resultsModal.submissions || []).map((s) => [
      s.full_name,
      s.class_name,
      s.email,
      s.score,
      s.max_score,
      `${s.percentage}%`,
      s.suggested_grade,
      new Date(s.submitted_at).toLocaleString('sr-RS'),
    ]);
    const csv =
      '\uFEFF' +
      [header, ...rows].map((r) => r.map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `rezultati-test-${resultsModal.test.id}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-8">
      {/* Existing Tests */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {tests.length === 0 ? (
          <div className="col-span-full p-6 text-center text-xs text-slate-400 bg-white dark:bg-zinc-900 rounded-2xl border border-slate-200 dark:border-zinc-800">
            Još nema kreiranih testova. Napravi prvi test ispod!
          </div>
        ) : (
          tests.map((t) => (
            <div
              key={t.id}
              className="p-5 rounded-2xl bg-white dark:bg-zinc-900/80 border border-slate-200 dark:border-zinc-800 flex flex-col justify-between gap-4"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                      t.is_active
                        ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300'
                        : 'bg-slate-100 text-slate-500 dark:bg-zinc-800 dark:text-zinc-400'
                    }`}
                  >
                    {t.is_active ? '● Aktivan na času' : 'Zatvoren'}
                  </span>
                  <span className="text-[11px] font-mono text-slate-400">
                    {t.target_class} • {t.duration_minutes} min {t.access_pin ? `• PIN: ${t.access_pin}` : ''}
                  </span>
                </div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">{t.title}</h3>
                <div className="text-xs text-slate-400 mt-1">
                  Pitanja: {(t.questions || []).length} • Predato radova: <b>{t.submission_count}</b>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-200/70 dark:border-zinc-800">
                <button
                  type="button"
                  onClick={() => toggleActive(t)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                    t.is_active
                      ? 'bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300'
                      : 'bg-emerald-600 text-white'
                  }`}
                >
                  {t.is_active ? 'Zatvori test' : 'Aktiviraj na času'}
                </button>
                <button
                  type="button"
                  onClick={() => openResults(t.id)}
                  className="px-3 py-1.5 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 text-xs font-bold cursor-pointer"
                >
                  Rezultati ({t.submission_count})
                </button>
                <button
                  type="button"
                  onClick={() => deleteTest(t.id)}
                  className="ml-auto px-2.5 py-1.5 rounded-lg text-xs text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 font-bold cursor-pointer"
                >
                  Obriši
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Create New Test Form */}
      <form
        onSubmit={handleCreateTest}
        className="bg-white dark:bg-zinc-900/80 border border-slate-200 dark:border-zinc-800 rounded-2xl p-6 space-y-4"
      >
        <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">+ Kreiraj novi kontrolni / test</h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Naziv testa (npr. Kontrolni 1 - SQL)"
            className="sm:col-span-2 px-3 py-2 rounded-xl bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 text-sm"
          />
          <input
            type="text"
            value={targetClass}
            onChange={(e) => setTargetClass(e.target.value)}
            placeholder="Odeljenje (npr. III-2 ili SVA)"
            className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 text-sm font-mono"
          />
          <div className="grid grid-cols-2 gap-2">
            <input
              type="number"
              min="1"
              value={durationMinutes}
              onChange={(e) => setDurationMinutes(e.target.value)}
              placeholder="Min"
              title="Trajanje (min)"
              className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 text-sm font-mono"
            />
            <input
              type="text"
              value={accessPin}
              onChange={(e) => setAccessPin(e.target.value)}
              placeholder="PIN (opc.)"
              className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 text-sm font-mono"
            />
          </div>
        </div>

        <input
          type="text"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Kratko uputstvo za učenike (opciono)..."
          className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 text-sm"
        />

        <div className="space-y-4 pt-2">
          {questions.map((q, qIdx) => (
            <div
              key={qIdx}
              className="p-4 rounded-xl bg-slate-50 dark:bg-zinc-950/60 border border-slate-200 dark:border-zinc-800 space-y-3"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400">Pitanje {qIdx + 1}</span>
                <div className="flex items-center gap-3">
                  <label className="text-xs text-slate-500 flex items-center gap-1">
                    Bodovi:
                    <input
                      type="number"
                      min="1"
                      value={q.points}
                      onChange={(e) => updateQuestion(qIdx, 'points', Number(e.target.value))}
                      className="w-14 px-2 py-1 rounded bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 text-xs font-mono"
                    />
                  </label>
                  {questions.length > 1 && (
                    <button
                      type="button"
                      onClick={() => setQuestions((prev) => prev.filter((_, i) => i !== qIdx))}
                      className="text-xs text-rose-500 font-bold cursor-pointer"
                    >
                      Ukloni
                    </button>
                  )}
                </div>
              </div>

              <input
                type="text"
                required
                value={q.question}
                onChange={(e) => updateQuestion(qIdx, 'question', e.target.value)}
                placeholder="Unesi tekst pitanja..."
                className="w-full px-3 py-2 rounded-lg bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 text-sm"
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {q.options.map((opt, oIdx) => (
                  <div key={oIdx} className="flex items-center gap-2">
                    <input
                      type="radio"
                      name={`correct-${qIdx}`}
                      checked={q.correctIndex === oIdx}
                      onChange={() => updateQuestion(qIdx, 'correctIndex', oIdx)}
                      title="Označi kao tačan odgovor"
                    />
                    <input
                      type="text"
                      required
                      value={opt}
                      onChange={(e) => updateOption(qIdx, oIdx, e.target.value)}
                      placeholder={`Odgovor ${oIdx + 1}`}
                      className="flex-1 px-2.5 py-1.5 rounded-lg bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 text-xs"
                    />
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        {msg && (
          <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-300 text-xs font-semibold">
            {msg}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setQuestions((prev) => [...prev, EMPTY_QUESTION()])}
            className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-zinc-800 text-xs font-bold text-slate-700 dark:text-zinc-200 cursor-pointer"
          >
            + Dodaj još jedno pitanje
          </button>
          <button
            type="submit"
            disabled={creating}
            className="px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold cursor-pointer"
          >
            {creating ? 'Kreiram...' : 'Sačuvaj test'}
          </button>
        </div>
      </form>

      {/* Results Modal */}
      {resultsModal && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setResultsModal(null)}
        >
          <div
            className="w-full max-w-3xl max-h-[85vh] bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 rounded-2xl p-6 flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">{resultsModal.test.title}</h3>
                <p className="text-xs text-slate-400">Predato: {resultsModal.submissions.length}</p>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={exportTestCsv}
                  className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-bold cursor-pointer"
                >
                  ↓ CSV
                </button>
                <button
                  type="button"
                  onClick={() => setResultsModal(null)}
                  className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-zinc-800 text-xs font-bold cursor-pointer"
                >
                  ✕
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-zinc-800 text-slate-400 uppercase">
                    <th className="py-2 px-3">Učenik</th>
                    <th className="py-2 px-3">Odeljenje</th>
                    <th className="py-2 px-3">Bodovi</th>
                    <th className="py-2 px-3">%</th>
                    <th className="py-2 px-3">Ocena</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200/70 dark:divide-zinc-800">
                  {resultsModal.submissions.map((s) => (
                    <tr key={s.id}>
                      <td className="py-2.5 px-3 font-bold text-slate-900 dark:text-white">{s.full_name}</td>
                      <td className="py-2.5 px-3 font-mono">{s.class_name}</td>
                      <td className="py-2.5 px-3 font-mono">{s.score}/{s.max_score}</td>
                      <td className="py-2.5 px-3 font-mono">{s.percentage}%</td>
                      <td className="py-2.5 px-3 font-mono font-bold text-emerald-600 dark:text-emerald-400">{s.suggested_grade}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
