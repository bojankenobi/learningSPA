// src/app/testovi/page.js
'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';

export default function TestoviPage() {
  const [tests, setTests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState('');

  // Active test taking state
  const [pinTarget, setPinTarget] = useState(null);
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState('');

  const [activeTest, setActiveTest] = useState(null);
  const [activePin, setActivePin] = useState('');
  const [answers, setAnswers] = useState({});
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);

  const loadTests = useCallback(async () => {
    setLoading(true);
    setAuthError('');
    try {
      const res = await fetch('/api/tests');
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error || 'Prijavi se da bi video aktivne testove.');
        return;
      }
      setTests(data.tests || []);
    } catch {
      setAuthError('Greška pri učitavanju testova.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadTests();
  }, [loadTests]);

  const startTest = async (testItem, pin = '') => {
    setPinError('');
    try {
      const res = await fetch(`/api/tests/${testItem.id}?pin=${encodeURIComponent(pin)}`);
      const data = await res.json();
      if (!res.ok) {
        setPinError(data.error || 'Ne može se otvoriti test.');
        return;
      }
      if (data.alreadySubmitted) {
        setResult(data.submission);
        setPinTarget(null);
        return;
      }
      setPinTarget(null);
      setActivePin(pin);
      setActiveTest(data.test);
      setAnswers({});
      setResult(null);
      setSecondsLeft((data.test.duration_minutes || 20) * 60);
    } catch {
      setPinError('Mrežna greška.');
    }
  };

  const handleSubmitTest = useCallback(async () => {
    if (!activeTest || submitting) return;
    setSubmitting(true);
    try {
      const orderedAnswers = activeTest.questions.map((_q, idx) =>
        answers[idx] !== undefined ? answers[idx] : -1
      );
      const res = await fetch(`/api/tests/${activeTest.id}/submit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ answers: orderedAnswers, pin: activePin }),
      });
      const data = await res.json();
      if (res.ok && data.submission) {
        setResult(data.submission);
        setActiveTest(null);
        loadTests();
      } else {
        alert(data.error || 'Greška pri predaji testa.');
      }
    } finally {
      setSubmitting(false);
    }
  }, [activeTest, answers, activePin, submitting, loadTests]);

  // Countdown timer
  useEffect(() => {
    if (!activeTest) return;
    if (secondsLeft <= 0) {
      handleSubmitTest();
      return;
    }
    const timer = setInterval(() => {
      setSecondsLeft((s) => s - 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [activeTest, secondsLeft, handleSubmitTest]);

  const formatTime = (sec) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  if (loading) {
    return <div className="py-16 text-center text-sm text-slate-400">Učitavanje testova...</div>;
  }

  if (authError) {
    return (
      <div className="max-w-lg mx-auto py-16 text-center bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 rounded-3xl p-8">
        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white mb-2">Školski testovi</h1>
        <p className="text-sm text-slate-500 dark:text-zinc-400 mb-6">{authError}</p>
        <Link
          href="/prijava"
          className="inline-flex px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm"
        >
          Prijavi se →
        </Link>
      </div>
    );
  }

  // ACTIVE TEST TAKING VIEW
  if (activeTest) {
    const answeredCount = Object.keys(answers).length;
    return (
      <div className="max-w-3xl mx-auto pb-20 animate-fadeIn">
        {/* Sticky Timer Bar */}
        <div className="sticky top-16 z-30 mb-6 p-4 rounded-2xl bg-white/95 dark:bg-zinc-900/95 backdrop-blur-md border border-indigo-200 dark:border-indigo-800/60 shadow-sm flex items-center justify-between gap-4">
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
              Test u toku
            </div>
            <h1 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">
              {activeTest.title}
            </h1>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-xs font-mono text-slate-500">
              {answeredCount}/{activeTest.questions.length}
            </span>
            <span
              className={`px-3 py-1.5 rounded-xl font-mono font-bold text-sm ${
                secondsLeft < 120
                  ? 'bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300 animate-pulse'
                  : 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300'
              }`}
            >
              ⏱ {formatTime(secondsLeft)}
            </span>
          </div>
        </div>

        <div className="space-y-6">
          {activeTest.questions.map((q, qIdx) => (
            <div
              key={q.id || qIdx}
              className="p-6 rounded-2xl bg-white dark:bg-zinc-900/80 border border-slate-200 dark:border-zinc-800"
            >
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-mono font-bold text-indigo-600 dark:text-indigo-400">
                  Pitanje {qIdx + 1}
                </span>
                <span className="text-[11px] font-mono text-slate-400">{q.points || 1} bod.</span>
              </div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white mb-4">{q.question}</h2>
              <div className="space-y-2">
                {(q.options || []).map((opt, optIdx) => {
                  const selected = answers[qIdx] === optIdx;
                  return (
                    <button
                      key={optIdx}
                      type="button"
                      onClick={() => setAnswers((prev) => ({ ...prev, [qIdx]: optIdx }))}
                      className={`w-full text-left px-4 py-3 rounded-xl border-2 text-sm font-medium transition-all cursor-pointer ${
                        selected
                          ? 'border-indigo-600 bg-indigo-50/70 dark:bg-indigo-950/40 text-indigo-900 dark:text-white'
                          : 'border-slate-200 dark:border-zinc-800 hover:border-indigo-400 text-slate-700 dark:text-zinc-300'
                      }`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-8 flex justify-end">
          <button
            type="button"
            onClick={handleSubmitTest}
            disabled={submitting}
            className="px-8 py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm shadow-sm cursor-pointer"
          >
            {submitting ? 'Predajem test...' : 'Završi i predaj test ✓'}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto pb-16 space-y-6 animate-fadeIn">
      <div>
        <div className="text-xs font-bold uppercase tracking-widest text-indigo-600 dark:text-indigo-400 mb-1">
          Provera znanja na času
        </div>
        <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
          Školski testovi i kontrolni
        </h1>
        <p className="text-sm text-slate-500 dark:text-zinc-400 mt-1">
          Ovde se pojavljuju aktivni testovi koje profesor uključi za tvoje odeljenje.
        </p>
      </div>

      {result && (
        <div className="p-6 rounded-2xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/60 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
              Test uspešno predat!
            </div>
            <div className="text-xl font-extrabold text-slate-900 dark:text-white mt-1">
              Osvojeno: {result.score} / {result.max_score} bodova ({result.percentage}%)
            </div>
          </div>
          <div className="px-5 py-3 rounded-2xl bg-emerald-600 text-white text-center">
            <div className="text-[10px] uppercase tracking-wider opacity-80">Predlog ocene</div>
            <div className="text-2xl font-black font-mono">{result.suggested_grade}</div>
          </div>
        </div>
      )}

      {tests.length === 0 ? (
        <div className="p-10 text-center bg-white dark:bg-zinc-900/70 border border-slate-200 dark:border-zinc-800 rounded-2xl text-sm text-slate-400">
          Trenutno nema aktivnih testova za tvoje odeljenje.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {tests.map((t) => {
            const done = Boolean(t.submission_id);
            return (
              <div
                key={t.id}
                className="bg-white dark:bg-zinc-900/80 border border-slate-200 dark:border-zinc-800 rounded-2xl p-6 flex flex-col justify-between gap-4"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="text-[11px] font-mono font-bold px-2.5 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300">
                      {t.target_class === 'SVA' ? 'Sva odeljenja' : `Odeljenje ${t.target_class}`}
                    </span>
                    <span className="text-xs font-mono text-slate-400">⏱ {t.duration_minutes} min</span>
                  </div>
                  <h2 className="text-lg font-bold text-slate-900 dark:text-white">{t.title}</h2>
                  {t.description && (
                    <p className="text-xs text-slate-500 dark:text-zinc-400 mt-1">{t.description}</p>
                  )}
                </div>

                {done ? (
                  <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/50 flex items-center justify-between text-xs font-bold text-emerald-700 dark:text-emerald-300">
                    <span>
                      Završeno: {t.score}/{t.max_score} ({t.percentage}%)
                    </span>
                    <span className="font-mono text-sm">Ocena: {t.suggested_grade}</span>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      if (t.requires_pin) {
                        setPinTarget(t);
                        setPinInput('');
                        setPinError('');
                      } else {
                        startTest(t, '');
                      }
                    }}
                    className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold cursor-pointer"
                  >
                    {t.requires_pin ? '🔒 Započni test (PIN)' : 'Započni test →'}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* PIN Modal */}
      {pinTarget && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setPinTarget(null)}
        >
          <div
            className="w-full max-w-sm bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 rounded-2xl p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-base font-extrabold text-slate-900 dark:text-white mb-1">
              Unesi PIN za test
            </h3>
            <p className="text-xs text-slate-500 mb-4">{pinTarget.title}</p>
            <input
              type="text"
              value={pinInput}
              onChange={(e) => setPinInput(e.target.value)}
              placeholder="PIN koji je dao profesor..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 text-sm mb-3"
            />
            {pinError && <div className="text-xs text-rose-500 mb-3">{pinError}</div>}
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setPinTarget(null)}
                className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-zinc-800 text-xs font-bold cursor-pointer"
              >
                Otkaži
              </button>
              <button
                type="button"
                onClick={() => startTest(pinTarget, pinInput)}
                className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold cursor-pointer"
              >
                Pokreni
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
