// src/app/prijava/page.js
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function PrijavaPage() {
  const router = useRouter();
  const [tab, setTab] = useState('login');
  const [roleType, setRoleType] = useState('student'); // 'student' | 'teacher'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [className, setClassName] = useState('');
  const [inviteCode, setInviteCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const endpoint = tab === 'login' ? '/api/auth/login' : '/api/auth/register';
      const payload =
        tab === 'login'
          ? { email, password }
          : {
              email,
              password,
              fullName,
              className: roleType === 'teacher' ? 'PROFESOR' : className,
              inviteCode: roleType === 'teacher' ? inviteCode : '',
            };

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'Došlo je do greške.');
        return;
      }

      window.dispatchEvent(new Event('auth-changed'));
      router.push(data.user?.role === 'teacher' ? '/profesor' : '/moj-profil');
      router.refresh();
    } catch {
      setError('Mrežna greška. Pokušaj ponovo.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto py-8 animate-fadeIn">
      <div className="bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 rounded-3xl p-6 sm:p-8 shadow-sm">
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white font-mono font-bold text-lg mb-3 shadow-sm shadow-indigo-500/30">
            {'</>'}
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            {tab === 'login' ? 'Prijava na platformu' : 'Kreiraj nalog'}
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-zinc-400 mt-1">
            {tab === 'login'
              ? 'Prijava važi i za učenike i za profesore.'
              : 'Izaberi tip naloga (Učenik ili Profesor) ispod.'}
          </p>
        </div>

        {/* Main Tab Switcher: Prijava / Registracija */}
        <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-slate-100 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 mb-5">
          <button
            type="button"
            onClick={() => {
              setTab('login');
              setError('');
            }}
            className={`py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              tab === 'login'
                ? 'bg-white dark:bg-zinc-800 text-slate-900 dark:text-white shadow-xs'
                : 'text-slate-500 dark:text-zinc-400'
            }`}
          >
            Prijava
          </button>
          <button
            type="button"
            onClick={() => {
              setTab('register');
              setError('');
            }}
            className={`py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              tab === 'register'
                ? 'bg-white dark:bg-zinc-800 text-slate-900 dark:text-white shadow-xs'
                : 'text-slate-500 dark:text-zinc-400'
            }`}
          >
            Registracija
          </button>
        </div>

        {/* Clear Role Selector on Registration */}
        {tab === 'register' && (
          <div className="grid grid-cols-2 gap-2.5 mb-5">
            <button
              type="button"
              onClick={() => {
                setRoleType('student');
                setError('');
              }}
              className={`p-3 rounded-xl border-2 text-left transition-all cursor-pointer ${
                roleType === 'student'
                  ? 'border-indigo-600 bg-indigo-50/70 dark:bg-indigo-950/40'
                  : 'border-slate-200 dark:border-zinc-800 hover:border-slate-300 dark:hover:border-zinc-700'
              }`}
            >
              <div className="text-xs font-extrabold text-slate-900 dark:text-white">Učenik</div>
              <div className="text-[11px] text-slate-500 dark:text-zinc-400 mt-0.5">
                Lekcije, domaći, testovi
              </div>
            </button>

            <button
              type="button"
              onClick={() => {
                setRoleType('teacher');
                setError('');
              }}
              className={`p-3 rounded-xl border-2 text-left transition-all cursor-pointer ${
                roleType === 'teacher'
                  ? 'border-amber-500 bg-amber-50/70 dark:bg-amber-950/30'
                  : 'border-slate-200 dark:border-zinc-800 hover:border-slate-300 dark:hover:border-zinc-700'
              }`}
            >
              <div className="text-xs font-extrabold text-slate-900 dark:text-white">Profesor</div>
              <div className="text-[11px] text-slate-500 dark:text-zinc-400 mt-0.5">
                Admin panel i ocenjivanje
              </div>
            </button>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {tab === 'register' && (
            <>
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-zinc-300 mb-1.5">
                  Ime i prezime
                </label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder={roleType === 'teacher' ? 'npr. Ivanka Pejić' : 'npr. Marko Petrović'}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              {roleType === 'student' ? (
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-zinc-300 mb-1.5">
                    Odeljenje
                  </label>
                  <input
                    type="text"
                    required
                    value={className}
                    onChange={(e) => setClassName(e.target.value)}
                    placeholder="npr. III-2"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
              ) : (
                <div>
                  <label className="block text-xs font-bold text-amber-700 dark:text-amber-400 mb-1.5">
                    Tajni profesorski kod (TEACHER_INVITE_CODE)
                  </label>
                  <input
                    type="password"
                    required
                    value={inviteCode}
                    onChange={(e) => setInviteCode(e.target.value)}
                    placeholder="Unesi profesorsku lozinku / kod..."
                    className="w-full px-3.5 py-2.5 rounded-xl bg-amber-50/50 dark:bg-zinc-950 border-2 border-amber-400/70 dark:border-amber-500/60 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-amber-500"
                  />
                </div>
              )}
            </>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-zinc-300 mb-1.5">
              Email adresa
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={roleType === 'teacher' ? 'profesor@skola.rs' : 'ucenik@skola.rs'}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-zinc-300 mb-1.5">
              Lozinka
            </label>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Najmanje 6 karaktera"
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
            />
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800/60 text-xs font-medium text-rose-700 dark:text-rose-300">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className={`w-full py-3 rounded-xl disabled:opacity-60 text-white font-semibold text-sm shadow-sm transition-colors cursor-pointer ${
              tab === 'register' && roleType === 'teacher'
                ? 'bg-amber-600 hover:bg-amber-500'
                : 'bg-indigo-600 hover:bg-indigo-500'
            }`}
          >
            {loading
              ? 'Sačekaj...'
              : tab === 'login'
                ? 'Prijavi se'
                : roleType === 'teacher'
                  ? 'Kreiraj profesorski nalog'
                  : 'Kreiraj učenički nalog'}
          </button>
        </form>
      </div>
    </div>
  );
}
