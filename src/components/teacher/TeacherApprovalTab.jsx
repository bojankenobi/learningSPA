// src/components/teacher/TeacherApprovalTab.jsx
'use client';

import { useState, useEffect } from 'react';

export default function TeacherApprovalTab() {
  const [teachers, setTeachers] = useState([]);
  const [isSuperAdmin, setIsSuperAdmin] = useState(false);
  const [loading, setLoading] = useState(true);

  const loadTeachers = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/teacher/approve');
      const data = await res.json();
      if (res.ok) {
        setIsSuperAdmin(Boolean(data.isSuperAdmin));
        setTeachers(data.teachers || []);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTeachers();
  }, []);

  const handleAction = async (teacherId, action) => {
    await fetch('/api/teacher/approve', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ teacherId, action }),
    });
    await loadTeachers();
  };

  if (loading) {
    return <div className="py-8 text-center text-xs text-slate-400">Učitavanje liste profesora...</div>;
  }

  if (!isSuperAdmin) {
    return (
      <div className="p-6 rounded-2xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 text-sm text-slate-500">
        Samo glavni administrator (prvi registrovani profesor) može da odobrava nove profesorske naloge.
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-zinc-900/80 border border-slate-200 dark:border-zinc-800 rounded-2xl p-6 space-y-4">
      <div>
        <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
          Profesorski nalozi i odobravanje
        </h2>
        <p className="text-xs text-slate-500 dark:text-zinc-400 mt-0.5">
          Svaki novi profesor koji pošalje zahtev preko skrivenog ulaza čeka tvoje odobrenje pre nego što može da uđe u sistem.
        </p>
      </div>

      <div className="divide-y divide-slate-200/70 dark:divide-zinc-800">
        {teachers.map((t) => (
          <div key={t.id} className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
                <span>{t.full_name}</span>
                {t.is_super_admin && (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-100 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300">
                    GLAVNI ADMIN
                  </span>
                )}
                {!t.approved && (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300">
                    ČEKA ODOBRENJE
                  </span>
                )}
                {t.approved && !t.is_super_admin && (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300">
                    ODOBREN
                  </span>
                )}
              </div>
              <div className="text-xs font-mono text-slate-400">{t.email}</div>
            </div>

            {!t.is_super_admin && (
              <div className="flex items-center gap-2">
                {!t.approved && (
                  <button
                    type="button"
                    onClick={() => handleAction(t.id, 'approve')}
                    className="px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold cursor-pointer"
                  >
                    Odobri ✓
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => handleAction(t.id, 'reject')}
                  className="px-3.5 py-1.5 rounded-lg bg-rose-50 dark:bg-rose-950/40 hover:bg-rose-600 hover:text-white text-rose-600 dark:text-rose-400 text-xs font-bold cursor-pointer"
                >
                  {t.approved ? 'Ukloni nalog' : 'Odbij ✕'}
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
