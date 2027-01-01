// src/app/profesor/page.js
'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { getAllLessons } from '@/config/navigation';
import StudentDossierModal from '@/components/teacher/StudentDossierModal';
import LessonEditorTab from '@/components/teacher/LessonEditorTab';
import TestsManagerTab from '@/components/teacher/TestsManagerTab';
import ClassAccessTab from '@/components/teacher/ClassAccessTab';
import TeacherApprovalTab from '@/components/teacher/TeacherApprovalTab';

export default function ProfesorPanelPage() {
  const totalLessons = getAllLessons().length;
  const [students, setStudents] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [selectedClass, setSelectedClass] = useState('SVA');
  const [activeTab, setActiveTab] = useState('students');
  const [selectedHw, setSelectedHw] = useState(null);
  const [dossierStudentId, setDossierStudentId] = useState(null);

  const [points, setPoints] = useState('10');
  const [grade, setGrade] = useState('5');
  const [comment, setComment] = useState('');
  const [savingGrade, setSavingGrade] = useState(false);

  const loadOverview = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/teacher/overview');
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Pristup odbijen. Prijavi se sa profesorskim nalogom.');
        return;
      }
      setStudents(data.students || []);
      setSubmissions(data.submissions || []);
    } catch {
      setError('Greška pri učitavanju profesorskog panela.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOverview();
  }, []);

  const classes = ['SVA', ...Array.from(new Set(students.map((s) => s.class_name).filter(Boolean)))];

  const filteredStudents =
    selectedClass === 'SVA' ? students : students.filter((s) => s.class_name === selectedClass);

  const filteredSubmissions =
    selectedClass === 'SVA' ? submissions : submissions.filter((s) => s.class_name === selectedClass);

  const pendingCount = filteredSubmissions.filter((s) => s.status === 'submitted').length;

  const openGrading = (hw) => {
    setSelectedHw(hw);
    setPoints(hw.points !== null && hw.points !== undefined ? String(hw.points) : '10');
    setGrade(hw.grade ? String(hw.grade) : '5');
    setComment(hw.teacher_comment || '');
  };

  const handleSaveGrade = async (e) => {
    e.preventDefault();
    if (!selectedHw) return;
    setSavingGrade(true);
    try {
      const res = await fetch('/api/teacher/grade', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          submissionId: selectedHw.id,
          points: Number(points),
          maxPoints: selectedHw.max_points || 10,
          grade: Number(grade),
          teacherComment: comment,
        }),
      });
      if (res.ok) {
        setSelectedHw(null);
        await loadOverview();
      }
    } finally {
      setSavingGrade(false);
    }
  };

  const handleExportCsv = () => {
    const header = [
      'Ime i prezime',
      'Email',
      'Odeljenje',
      `Završene lekcije (od ${totalLessons})`,
      'Napredak (%)',
      'Kviz bodovi',
      'Predati domaći',
      'Bodovi domaći',
      'Prosečna ocena',
      'Unosi u dnevniku',
    ];

    const rows = filteredStudents.map((s) => {
      const pct = totalLessons > 0 ? Math.round((s.completed_lessons / totalLessons) * 100) : 0;
      return [
        s.full_name,
        s.email,
        s.class_name,
        s.completed_lessons,
        `${pct}%`,
        `${s.quiz_score_sum}/${s.quiz_max_sum}`,
        s.homework_count,
        s.total_points,
        s.avg_grade || '-',
        s.log_count,
      ];
    });

    const csv =
      '\uFEFF' +
      [header, ...rows]
        .map((r) => r.map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`).join(','))
        .join('\n');

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `izvestaj-ucenici-${selectedClass.toLowerCase()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (loading) {
    return <div className="py-16 text-center text-sm text-slate-400">Učitavanje profesorskog panela...</div>;
  }

  if (error) {
    return (
      <div className="max-w-lg mx-auto py-16 text-center bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 rounded-3xl p-8">
        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white mb-2">
          Profesorski panel
        </h1>
        <p className="text-sm text-rose-600 dark:text-rose-400 mb-6">{error}</p>
        <Link
          href="/prijava"
          className="inline-flex px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm"
        >
          Prijavi se kao profesor →
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-16 animate-fadeIn">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white dark:bg-zinc-900/80 border border-slate-200 dark:border-zinc-800 rounded-3xl p-6">
        <div>
          <div className="text-xs font-bold uppercase tracking-widest text-indigo-600 dark:text-indigo-400 mb-1">
            Administracija, gradivo i testovi
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Profesorski Admin Panel
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-zinc-400 mt-0.5">
            Klikni na bilo kog učenika za kompletan dosije, uređuj gradivo u bazi ili pokreći testove na času.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={selectedClass}
            onChange={(e) => setSelectedClass(e.target.value)}
            aria-label="Filter po odeljenju"
            className="px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 text-xs font-bold text-slate-700 dark:text-zinc-200"
          >
            {classes.map((c) => (
              <option key={c} value={c}>
                {c === 'SVA' ? 'Sva odeljenja' : `Odeljenje ${c}`}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={handleExportCsv}
            className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-xs cursor-pointer"
          >
            ↓ Preuzmi Excel (CSV)
          </button>
        </div>
      </div>

      {/* 4 Admin Tabs */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setActiveTab('students')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
            activeTab === 'students'
              ? 'bg-indigo-600 text-white'
              : 'bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 text-slate-600 dark:text-zinc-300'
          }`}
        >
          Učenici & Dosije ({filteredStudents.length})
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('homework')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer flex items-center gap-2 ${
            activeTab === 'homework'
              ? 'bg-indigo-600 text-white'
              : 'bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 text-slate-600 dark:text-zinc-300'
          }`}
        >
          <span>Predati domaći ({filteredSubmissions.length})</span>
          {pendingCount > 0 && (
            <span className="px-1.5 py-0.5 rounded-full text-[10px] bg-amber-500 text-white">
              {pendingCount} novih
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('lessons')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
            activeTab === 'lessons'
              ? 'bg-indigo-600 text-white'
              : 'bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 text-slate-600 dark:text-zinc-300'
          }`}
        >
          Gradivo (Editor)
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('tests')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
            activeTab === 'tests'
              ? 'bg-indigo-600 text-white'
              : 'bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 text-slate-600 dark:text-zinc-300'
          }`}
        >
          Školski testovi
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('classes')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
            activeTab === 'classes'
              ? 'bg-indigo-600 text-white'
              : 'bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 text-slate-600 dark:text-zinc-300'
          }`}
        >
          Odeljenja i pristup
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('approvals')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
            activeTab === 'approvals'
              ? 'bg-indigo-600 text-white'
              : 'bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 text-slate-600 dark:text-zinc-300'
          }`}
        >
          Profesori (Admin)
        </button>
      </div>

      {/* TAB 1: STUDENTS TABLE */}
      {activeTab === 'students' && (
        <div className="bg-white dark:bg-zinc-900/80 border border-slate-200 dark:border-zinc-800 rounded-2xl overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-950/50 text-[11px] uppercase tracking-wider text-slate-500 dark:text-zinc-400">
                <th className="py-3.5 px-4">Učenik</th>
                <th className="py-3.5 px-4">Odeljenje</th>
                <th className="py-3.5 px-4">Lekcije</th>
                <th className="py-3.5 px-4">Kvizovi</th>
                <th className="py-3.5 px-4">Domaći</th>
                <th className="py-3.5 px-4">Bodovi</th>
                <th className="py-3.5 px-4">Prosek</th>
                <th className="py-3.5 px-4 text-right">Rad učenika</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/70 dark:divide-zinc-800">
              {filteredStudents.length === 0 ? (
                <tr>
                  <td colSpan="8" className="py-8 text-center text-xs text-slate-400">
                    Nema registrovanih učenika u ovom prikazu.
                  </td>
                </tr>
              ) : (
                filteredStudents.map((s) => {
                  const pct = totalLessons > 0 ? Math.round((s.completed_lessons / totalLessons) * 100) : 0;
                  return (
                    <tr key={s.id} className="hover:bg-slate-50/70 dark:hover:bg-zinc-800/40">
                      <td className="py-3 px-4">
                        <div className="font-bold text-slate-900 dark:text-white">{s.full_name}</div>
                        <div className="text-[11px] font-mono text-slate-400">{s.email}</div>
                      </td>
                      <td className="py-3 px-4 font-mono text-xs font-bold text-indigo-600 dark:text-indigo-400">
                        {s.class_name || '—'}
                      </td>
                      <td className="py-3 px-4 font-mono text-xs">
                        {s.completed_lessons}/{totalLessons} ({pct}%)
                      </td>
                      <td className="py-3 px-4 font-mono text-xs">
                        {s.quiz_score_sum}/{s.quiz_max_sum}
                      </td>
                      <td className="py-3 px-4 font-mono text-xs">{s.homework_count}</td>
                      <td className="py-3 px-4 font-mono text-xs font-bold text-emerald-600 dark:text-emerald-400">
                        {s.total_points}
                      </td>
                      <td className="py-3 px-4 font-mono text-xs font-bold text-amber-600 dark:text-amber-400">
                        {Number(s.avg_grade) > 0 ? s.avg_grade : '—'}
                      </td>
                      <td className="py-3 px-4 text-right">
                        <button
                          type="button"
                          onClick={() => setDossierStudentId(s.id)}
                          className="px-3 py-1.5 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 hover:bg-indigo-600 hover:text-white text-indigo-700 dark:text-indigo-300 text-xs font-bold transition-colors cursor-pointer"
                        >
                          Otvori dosije →
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* TAB 2: HOMEWORK SUBMISSIONS & GRADING */}
      {activeTab === 'homework' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {filteredSubmissions.length === 0 ? (
            <div className="col-span-full py-10 text-center text-xs text-slate-400 bg-white dark:bg-zinc-900 rounded-2xl border border-slate-200 dark:border-zinc-800">
              Nema predatih domaćih zadataka.
            </div>
          ) : (
            filteredSubmissions.map((hw) => (
              <div
                key={hw.id}
                className="bg-white dark:bg-zinc-900/80 border border-slate-200 dark:border-zinc-800 rounded-2xl p-5 flex flex-col justify-between gap-3"
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div>
                      <div className="font-bold text-sm text-slate-900 dark:text-white">
                        {hw.student_name}{' '}
                        <span className="text-xs font-mono text-indigo-500">({hw.class_name})</span>
                      </div>
                      <div className="text-xs font-semibold text-slate-600 dark:text-zinc-300">
                        {hw.task_title}
                      </div>
                    </div>
                    {hw.status === 'graded' ? (
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300 shrink-0">
                        Ocena {hw.grade} • {hw.points}/{hw.max_points}
                      </span>
                    ) : (
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300 shrink-0">
                        Za pregled
                      </span>
                    )}
                  </div>

                  <pre className="p-3 rounded-xl bg-zinc-950 text-zinc-200 font-mono text-xs max-h-40 overflow-auto border border-zinc-800">
                    {hw.code}
                  </pre>

                  {hw.teacher_comment && (
                    <div className="mt-2 text-xs text-slate-500 dark:text-zinc-400">
                      <b>Komentar:</b> {hw.teacher_comment}
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-slate-200/70 dark:border-zinc-800">
                  <span className="text-[10px] font-mono text-slate-400">
                    {hw.language.toUpperCase()} • {new Date(hw.submitted_at).toLocaleString('sr-RS')}
                  </span>
                  <button
                    type="button"
                    onClick={() => openGrading(hw)}
                    className="px-3.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold cursor-pointer"
                  >
                    {hw.status === 'graded' ? 'Izmeni ocenu' : 'Oceni rad'}
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* TAB 3: LESSON MARKDOWN CMS */}
      {activeTab === 'lessons' && <LessonEditorTab />}

      {/* TAB 4: SCHOOL TESTS MANAGER */}
      {activeTab === 'tests' && <TestsManagerTab />}

      {/* TAB 5: CLASS CURRICULUM ACCESS */}
      {activeTab === 'classes' && <ClassAccessTab />}

      {/* TAB 6: SUPER-ADMIN TEACHER APPROVALS */}
      {activeTab === 'approvals' && <TeacherApprovalTab />}

      {/* STUDENT DOSSIER MODAL */}
      {dossierStudentId && (
        <StudentDossierModal
          studentId={dossierStudentId}
          onClose={() => setDossierStudentId(null)}
        />
      )}

      {/* GRADING MODAL */}
      {selectedHw && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setSelectedHw(null)}
        >
          <div
            className="w-full max-w-xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 rounded-2xl p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="text-lg font-extrabold text-slate-900 dark:text-white mb-1">
              Ocenjivanje: {selectedHw.student_name} ({selectedHw.class_name})
            </h2>
            <p className="text-xs text-slate-500 dark:text-zinc-400 mb-4">{selectedHw.task_title}</p>

            <pre className="p-3 rounded-xl bg-zinc-950 text-zinc-200 font-mono text-xs max-h-48 overflow-auto border border-zinc-800 mb-4">
              {selectedHw.code}
            </pre>

            <form onSubmit={handleSaveGrade} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-600 dark:text-zinc-300 mb-1">
                    Bodovi (od {selectedHw.max_points || 10})
                  </label>
                  <input
                    type="number"
                    min="0"
                    max={selectedHw.max_points || 10}
                    value={points}
                    onChange={(e) => setPoints(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 dark:text-zinc-300 mb-1">
                    Ocena (1–5)
                  </label>
                  <select
                    value={grade}
                    onChange={(e) => setGrade(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 text-sm"
                  >
                    <option value="5">5 — Odličan</option>
                    <option value="4">4 — Vrlo dobar</option>
                    <option value="3">3 — Dobar</option>
                    <option value="2">2 — Dovoljan</option>
                    <option value="1">1 — Nedovoljan</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-zinc-300 mb-1">
                  Komentar učeniku
                </label>
                <textarea
                  rows="3"
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Pohvala ili sugestija šta da popravi..."
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 text-sm resize-none"
                />
              </div>

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedHw(null)}
                  className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-zinc-800 text-xs font-bold text-slate-600 dark:text-zinc-300 cursor-pointer"
                >
                  Otkaži
                </button>
                <button
                  type="submit"
                  disabled={savingGrade}
                  className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold cursor-pointer"
                >
                  {savingGrade ? 'Čuvanje...' : 'Sačuvaj ocenu'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
