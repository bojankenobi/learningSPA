// src/app/moj-profil/page.js
'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { getAllLessons } from '@/config/navigation';
import { useProgress } from '@/hooks/useProgress';

export default function MojProfilPage() {
  const router = useRouter();
  const { completedLessons } = useProgress();
  const totalLessons = getAllLessons().length;

  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submissions, setSubmissions] = useState([]);
  const [quizzes, setQuizzes] = useState([]);
  const [logs, setLogs] = useState([]);
  const [newLog, setNewLog] = useState('');
  const [savingLog, setSavingLog] = useState(false);

  useEffect(() => {
    let active = true;
    const loadAll = async () => {
      try {
        const meRes = await fetch('/api/auth/me');
        const meData = await meRes.json();
        if (!active) return;

        if (!meData.user) {
          setUser(null);
          setLoading(false);
          return;
        }
        setUser(meData.user);

        const [hwRes, quizRes, logsRes] = await Promise.all([
          fetch('/api/homework'),
          fetch('/api/quiz'),
          fetch('/api/logs'),
        ]);
        const [hwData, quizData, logsData] = await Promise.all([
          hwRes.json(),
          quizRes.json(),
          logsRes.json(),
        ]);
        if (!active) return;
        setSubmissions(hwData.submissions || []);
        setQuizzes(quizData.attempts || []);
        setLogs(logsData.logs || []);
      } finally {
        if (active) setLoading(false);
      }
    };
    loadAll();
    return () => {
      active = false;
    };
  }, []);

  const handleAddLog = async (e) => {
    e.preventDefault();
    if (!newLog.trim()) return;
    setSavingLog(true);
    try {
      const res = await fetch('/api/logs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ entryText: newLog }),
      });
      const data = await res.json();
      if (res.ok && data.log) {
        setLogs((prev) => [data.log, ...prev]);
        setNewLog('');
      }
    } finally {
      setSavingLog(false);
    }
  };

  const handleDeleteLog = async (id) => {
    await fetch(`/api/logs?id=${id}`, { method: 'DELETE' });
    setLogs((prev) => prev.filter((l) => l.id !== id));
  };

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    window.dispatchEvent(new Event('auth-changed'));
    router.push('/');
    router.refresh();
  };

  if (loading) {
    return <div className="py-16 text-center text-sm text-slate-400">Učitavanje profila...</div>;
  }

  if (!user) {
    return (
      <div className="max-w-lg mx-auto py-16 text-center bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 rounded-3xl p-8">
        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white mb-2">
          Nisi prijavljen
        </h1>
        <p className="text-sm text-slate-500 dark:text-zinc-400 mb-6">
          Prijavi se da bi video svoju statistiku, dnevnik rada i ocene za domaće zadatke.
        </p>
        <Link
          href="/prijava"
          className="inline-flex px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm"
        >
          Idi na prijavu →
        </Link>
      </div>
    );
  }

  const gradedHw = submissions.filter((s) => s.grade);
  const avgGrade =
    gradedHw.length > 0
      ? (gradedHw.reduce((sum, s) => sum + Number(s.grade), 0) / gradedHw.length).toFixed(2)
      : '—';
  const totalPoints = submissions.reduce((sum, s) => sum + (Number(s.points) || 0), 0);
  const progressPct = totalLessons > 0 ? Math.round((completedLessons.length / totalLessons) * 100) : 0;

  return (
    <div className="space-y-8 pb-16 animate-fadeIn">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-zinc-900/80 border border-slate-200 dark:border-zinc-800 rounded-3xl p-6">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-mono font-bold px-2.5 py-0.5 rounded-full bg-indigo-100 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300">
              {user.role === 'teacher' ? 'PROFESOR' : `ODELJENJE ${user.class_name || '—'}`}
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            {user.full_name}
          </h1>
          <p className="text-xs font-mono text-slate-400 dark:text-zinc-500 mt-0.5">{user.email}</p>
        </div>

        <div className="flex items-center gap-2">
          {user.role === 'teacher' && (
            <Link
              href="/profesor"
              className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold"
            >
              Profesorski panel
            </Link>
          )}
          <button
            type="button"
            onClick={handleLogout}
            className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-zinc-800 hover:bg-rose-50 dark:hover:bg-rose-950/40 text-slate-600 dark:text-zinc-300 hover:text-rose-600 text-xs font-bold cursor-pointer"
          >
            Odjavi se
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-zinc-900/80 border border-slate-200 dark:border-zinc-800 rounded-2xl p-5">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Lekcije</div>
          <div className="text-2xl font-extrabold font-mono text-slate-900 dark:text-white mt-1">
            {completedLessons.length}/{totalLessons}{' '}
            <span className="text-sm text-indigo-500">({progressPct}%)</span>
          </div>
        </div>
        <div className="bg-white dark:bg-zinc-900/80 border border-slate-200 dark:border-zinc-800 rounded-2xl p-5">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Predati domaći</div>
          <div className="text-2xl font-extrabold font-mono text-slate-900 dark:text-white mt-1">
            {submissions.length}
          </div>
        </div>
        <div className="bg-white dark:bg-zinc-900/80 border border-slate-200 dark:border-zinc-800 rounded-2xl p-5">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Osvojeni bodovi</div>
          <div className="text-2xl font-extrabold font-mono text-emerald-600 dark:text-emerald-400 mt-1">
            {totalPoints}
          </div>
        </div>
        <div className="bg-white dark:bg-zinc-900/80 border border-slate-200 dark:border-zinc-800 rounded-2xl p-5">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Prosečna ocena</div>
          <div className="text-2xl font-extrabold font-mono text-amber-600 dark:text-amber-400 mt-1">
            {avgGrade}
          </div>
        </div>
      </div>

      {/* Main 2-column grid: Work Log + Homework */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Student Work Log */}
        <section className="bg-white dark:bg-zinc-900/80 border border-slate-200 dark:border-zinc-800 rounded-2xl p-6">
          <h2 className="text-lg font-extrabold text-slate-900 dark:text-white mb-1">
            Moj dnevnik rada (Log)
          </h2>
          <p className="text-xs text-slate-500 dark:text-zinc-400 mb-4">
            Zapiši šta si danas naučio, gde si zapeo ili pitanja za sledeći čas.
          </p>

          <form onSubmit={handleAddLog} className="flex gap-2 mb-5">
            <input
              type="text"
              value={newLog}
              onChange={(e) => setNewLog(e.target.value)}
              placeholder="npr. Završio sam SQL JOIN i uradio 2 zadatka u Python-u..."
              className="flex-1 px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
            />
            <button
              type="submit"
              disabled={savingLog}
              className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shrink-0 cursor-pointer"
            >
              Dodaj
            </button>
          </form>

          {logs.length === 0 ? (
            <div className="text-xs text-slate-400 italic py-4">Još nemaš unosa u dnevniku rada.</div>
          ) : (
            <ul className="space-y-2.5 max-h-80 overflow-y-auto pr-1">
              {logs.map((entry) => (
                <li
                  key={entry.id}
                  className="p-3.5 rounded-xl bg-slate-50 dark:bg-zinc-950/60 border border-slate-200/70 dark:border-zinc-800 flex items-start justify-between gap-3"
                >
                  <div>
                    <p className="text-sm text-slate-700 dark:text-zinc-200">{entry.entry_text}</p>
                    <span className="text-[10px] font-mono text-slate-400 mt-1 block">
                      {new Date(entry.created_at).toLocaleString('sr-RS')}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeleteLog(entry.id)}
                    className="text-xs text-slate-400 hover:text-rose-500 cursor-pointer"
                    title="Obriši belešku"
                  >
                    ✕
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Homework & Grades */}
        <section className="bg-white dark:bg-zinc-900/80 border border-slate-200 dark:border-zinc-800 rounded-2xl p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
                Moji domaći zadaci i ocene
              </h2>
              <p className="text-xs text-slate-500 dark:text-zinc-400">
                Predati radovi iz Laboratorije koda i komentari profesora.
              </p>
            </div>
            <Link href="/vezbaonica" className="text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline">
              + Novi rad
            </Link>
          </div>

          {submissions.length === 0 ? (
            <div className="text-xs text-slate-400 italic py-4">
              Još nisi predao nijedan domaći zadatak. Otvori Laboratoriju koda i klikni „Predaj domaći“.
            </div>
          ) : (
            <div className="space-y-3 max-h-96 overflow-y-auto pr-1">
              {submissions.map((hw) => (
                <div
                  key={hw.id}
                  className="p-4 rounded-xl bg-slate-50 dark:bg-zinc-950/60 border border-slate-200/80 dark:border-zinc-800"
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="font-bold text-sm text-slate-900 dark:text-white">
                      {hw.task_title}
                    </span>
                    {hw.status === 'graded' ? (
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300">
                        Ocena: {hw.grade || '—'} ({hw.points ?? 0}/{hw.max_points} bod.)
                      </span>
                    ) : (
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300">
                        Čeka pregled
                      </span>
                    )}
                  </div>
                  <div className="text-[11px] font-mono text-slate-400">
                    {hw.language.toUpperCase()} • {new Date(hw.submitted_at).toLocaleString('sr-RS')}
                  </div>
                  {hw.teacher_comment && (
                    <div className="mt-2 p-2.5 rounded-lg bg-indigo-50/70 dark:bg-indigo-950/30 border-l-2 border-indigo-500 text-xs text-slate-700 dark:text-zinc-300">
                      <b>Profesor:</b> {hw.teacher_comment}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {quizzes.length > 0 && (
            <div className="mt-6 pt-5 border-t border-slate-200 dark:border-zinc-800">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                Poslednji kvizovi ({quizzes.length})
              </h3>
              <div className="space-y-1.5">
                {quizzes.slice(0, 5).map((q) => (
                  <div key={q.id} className="flex justify-between text-xs text-slate-600 dark:text-zinc-300">
                    <span className="truncate">{q.quiz_title}</span>
                    <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400 shrink-0 ml-2">
                      {q.score}/{q.max_score}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
