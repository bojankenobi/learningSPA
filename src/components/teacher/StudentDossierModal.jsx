// src/components/teacher/StudentDossierModal.jsx
'use client';

import { useState, useEffect } from 'react';

export default function StudentDossierModal({ studentId, onClose }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    fetch(`/api/teacher/student/${studentId}`)
      .then((r) => r.json().then((d) => ({ ok: r.ok, d })))
      .then(({ ok, d }) => {
        if (!active) return;
        if (!ok) setError(d.error || 'Greška pri učitavanju dosijea.');
        else setData(d);
      })
      .catch(() => active && setError('Mrežna greška.'))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [studentId]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl max-h-[88vh] bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 rounded-3xl shadow-2xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-slate-200 dark:border-zinc-800 flex items-center justify-between">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-widest text-indigo-600 dark:text-indigo-400">
              Dosije učenika
            </div>
            <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
              {data?.student?.full_name || 'Učitavanje...'}{' '}
              {data?.student?.class_name && (
                <span className="text-sm font-mono text-indigo-500">({data.student.class_name})</span>
              )}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-zinc-800 text-xs font-bold text-slate-600 dark:text-zinc-300 cursor-pointer"
          >
            Zatvori ✕
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {loading ? (
            <div className="py-12 text-center text-sm text-slate-400">Učitavanje rada učenika...</div>
          ) : error ? (
            <div className="text-sm text-rose-500">{error}</div>
          ) : (
            <>
              {/* 1. School Test Results */}
              <section>
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                  Školski testovi ({data.testSubmissions.length})
                </h3>
                {data.testSubmissions.length === 0 ? (
                  <p className="text-xs text-slate-400 italic">Učenik još nije radio školske testove.</p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {data.testSubmissions.map((ts) => (
                      <div
                        key={ts.id}
                        className="p-3.5 rounded-xl bg-slate-50 dark:bg-zinc-950/60 border border-slate-200 dark:border-zinc-800 flex items-center justify-between"
                      >
                        <div>
                          <div className="font-bold text-sm text-slate-900 dark:text-white">{ts.test_title}</div>
                          <div className="text-[11px] font-mono text-slate-400">
                            {ts.score}/{ts.max_score} ({ts.percentage}%)
                          </div>
                        </div>
                        <span className="px-3 py-1 rounded-lg bg-emerald-100 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 font-mono font-bold text-sm">
                          Ocena {ts.suggested_grade}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </section>

              {/* 2. Homework Submissions */}
              <section>
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                  Predati domaći zadaci ({data.homeworkSubmissions.length})
                </h3>
                {data.homeworkSubmissions.length === 0 ? (
                  <p className="text-xs text-slate-400 italic">Nema predatih domaćih zadataka.</p>
                ) : (
                  <div className="space-y-3">
                    {data.homeworkSubmissions.map((hw) => (
                      <div
                        key={hw.id}
                        className="p-4 rounded-xl bg-slate-50 dark:bg-zinc-950/60 border border-slate-200 dark:border-zinc-800"
                      >
                        <div className="flex items-center justify-between mb-2">
                          <span className="font-bold text-sm text-slate-900 dark:text-white">{hw.task_title}</span>
                          <span className="text-xs font-mono font-bold text-indigo-600 dark:text-indigo-400">
                            {hw.status === 'graded' ? `Ocena ${hw.grade} (${hw.points}/${hw.max_points})` : 'Čeka pregled'}
                          </span>
                        </div>
                        <pre className="p-3 rounded-lg bg-zinc-950 text-zinc-200 font-mono text-xs max-h-36 overflow-auto border border-zinc-800">
                          {hw.code}
                        </pre>
                        {hw.teacher_comment && (
                          <div className="mt-2 text-xs text-slate-500">Komentar: {hw.teacher_comment}</div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </section>

              {/* 3. Completed Lessons */}
              <section>
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                  Završene lekcije ({data.completedLessons.length})
                </h3>
                {data.completedLessons.length === 0 ? (
                  <p className="text-xs text-slate-400 italic">Nema označenih završenih lekcija.</p>
                ) : (
                  <div className="flex flex-wrap gap-1.5">
                    {data.completedLessons.map((lp) => (
                      <span
                        key={lp.lesson_slug}
                        className="px-2.5 py-1 rounded-lg text-xs font-mono bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/50"
                      >
                        ✓ {lp.lesson_slug}
                      </span>
                    ))}
                  </div>
                )}
              </section>

              {/* 4. Student Work Log */}
              <section>
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                  Dnevnik rada učenika ({data.studentLogs.length})
                </h3>
                {data.studentLogs.length === 0 ? (
                  <p className="text-xs text-slate-400 italic">Učenik nema unosa u dnevniku rada.</p>
                ) : (
                  <ul className="space-y-2">
                    {data.studentLogs.map((log) => (
                      <li
                        key={log.id}
                        className="p-3 rounded-xl bg-slate-50 dark:bg-zinc-950/60 border border-slate-200 dark:border-zinc-800 text-sm text-slate-700 dark:text-zinc-200"
                      >
                        <div>{log.entry_text}</div>
                        <div className="text-[10px] font-mono text-slate-400 mt-1">
                          {new Date(log.created_at).toLocaleString('sr-RS')}
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
