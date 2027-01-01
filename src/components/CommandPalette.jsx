// src/components/CommandPalette.jsx
'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { searchIndex } from '../config/searchIndex';

export default function CommandPalette() {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const inputRef = useRef(null);
  const router = useRouter();

  // Hidden Teacher Portal state (unlocked ONLY via server-side /api/auth/teacher-gate)
  const [teacherMode, setTeacherMode] = useState(false);
  const [gateCode, setGateCode] = useState('');
  const [teacherTab, setTeacherTab] = useState('login'); // 'login' | 'register'
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState('');
  const [authSuccess, setAuthSuccess] = useState('');

  const closePalette = () => {
    setIsOpen(false);
    setQuery('');
    setTeacherMode(false);
    setGateCode('');
    setAuthError('');
    setAuthSuccess('');
  };

  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsOpen((prev) => {
          if (prev) {
            setQuery('');
            setTeacherMode(false);
          }
          return !prev;
        });
      }
      if (e.key === 'Escape') {
        setIsOpen(false);
        setQuery('');
        setTeacherMode(false);
      }
    };

    const handleOpenSearch = () => setIsOpen(true);

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('otvori-pretragu', handleOpenSearch);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('otvori-pretragu', handleOpenSearch);
    };
  }, []);

  useEffect(() => {
    if (isOpen && !teacherMode) {
      const id = setTimeout(() => inputRef.current?.focus(), 40);
      return () => clearTimeout(id);
    }
  }, [isOpen, teacherMode]);

  const filteredResults =
    query.trim() === ''
      ? searchIndex.filter((item) => item.id !== 'profesor').slice(0, 6)
      : searchIndex.filter(
          (item) =>
            item.id !== 'profesor' &&
            (item.title.toLowerCase().includes(query.toLowerCase()) ||
              item.category.toLowerCase().includes(query.toLowerCase()))
        );

  const handleSelect = (path) => {
    closePalette();
    router.push(path);
  };

  // Pressing Enter checks server-side if typed text is the secret Teacher Gate passphrase
  const handleSearchKeyDown = async (e) => {
    if (e.key !== 'Enter') return;
    const trimmed = query.trim();
    if (!trimmed) return;

    try {
      const res = await fetch('/api/auth/teacher-gate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passphrase: trimmed }),
      });
      const data = await res.json();
      if (data?.unlocked) {
        e.preventDefault();
        setGateCode(trimmed);
        setQuery('');
        setTeacherMode(true);
        setAuthError('');
        setAuthSuccess('');
        return;
      }
    } catch {
      // ignore network error and keep normal search behavior
    }

    if (filteredResults.length > 0) {
      handleSelect(filteredResults[0].path);
    }
  };

  const handleTeacherAuth = async (e) => {
    e.preventDefault();
    setAuthLoading(true);
    setAuthError('');
    setAuthSuccess('');

    try {
      const endpoint = teacherTab === 'login' ? '/api/auth/login' : '/api/auth/register';
      const payload =
        teacherTab === 'login'
          ? { email, password }
          : { email, password, fullName, className: 'PROFESOR', inviteCode: gateCode };

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (!res.ok) {
        setAuthError(data.error || 'Greška pri prijavi.');
        return;
      }

      if (data.pendingApproval) {
        setAuthSuccess(data.message);
        setFullName('');
        setEmail('');
        setPassword('');
        return;
      }

      window.dispatchEvent(new Event('auth-changed'));
      closePalette();
      router.push('/profesor');
      router.refresh();
    } catch {
      setAuthError('Mrežna greška. Pokušaj ponovo.');
    } finally {
      setAuthLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={teacherMode ? 'Profesorski portal' : 'Pretraga lekcija'}
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-start justify-center pt-[10vh] px-4 animate-fadeIn"
      onClick={closePalette}
    >
      <div
        className="w-full max-w-xl bg-white dark:bg-zinc-900 rounded-2xl shadow-2xl overflow-hidden border border-slate-200 dark:border-zinc-800 flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {teacherMode ? (
          /* HIDDEN TEACHER LOGIN / SIGNUP PORTAL */
          <div className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <div className="text-[10px] font-mono font-bold uppercase tracking-widest text-amber-600 dark:text-amber-400">
                  Pristup otključan
                </div>
                <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
                  Profesorski Portal
                </h2>
              </div>
              <button
                type="button"
                onClick={closePalette}
                className="text-xs font-mono font-bold bg-slate-100 dark:bg-zinc-800 text-slate-500 px-2.5 py-1 rounded-lg cursor-pointer"
              >
                ESC
              </button>
            </div>

            <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-slate-100 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 mb-5">
              <button
                type="button"
                onClick={() => {
                  setTeacherTab('login');
                  setAuthError('');
                  setAuthSuccess('');
                }}
                className={`py-2 rounded-lg text-xs font-bold cursor-pointer ${
                  teacherTab === 'login'
                    ? 'bg-white dark:bg-zinc-800 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-500'
                }`}
              >
                Prijava profesora
              </button>
              <button
                type="button"
                onClick={() => {
                  setTeacherTab('register');
                  setAuthError('');
                  setAuthSuccess('');
                }}
                className={`py-2 rounded-lg text-xs font-bold cursor-pointer ${
                  teacherTab === 'register'
                    ? 'bg-white dark:bg-zinc-800 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-500'
                }`}
              >
                Novi profesor (Zahtev)
              </button>
            </div>

            <form onSubmit={handleTeacherAuth} className="space-y-3.5">
              {teacherTab === 'register' && (
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-zinc-300 mb-1">
                    Ime i prezime profesora
                  </label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="npr. Ivanka Pejić"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-amber-500"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-zinc-300 mb-1">
                  Email adresa
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="profesor@skola.rs"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-zinc-300 mb-1">
                  Lozinka
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Najmanje 6 karaktera"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-amber-500"
                />
              </div>

              {authError && (
                <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800/60 text-xs font-medium text-rose-700 dark:text-rose-300">
                  {authError}
                </div>
              )}

              {authSuccess && (
                <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/60 text-xs font-medium text-emerald-700 dark:text-emerald-300">
                  {authSuccess}
                </div>
              )}

              <button
                type="submit"
                disabled={authLoading}
                className="w-full py-3 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-bold text-sm cursor-pointer"
              >
                {authLoading
                  ? 'Sačekaj...'
                  : teacherTab === 'login'
                    ? 'Prijavi se u Profesorski Panel'
                    : 'Pošalji zahtev za profesorski nalog'}
              </button>
            </form>
          </div>
        ) : (
          /* NORMAL SEARCH PALETTE */
          <>
            <div className="flex items-center px-4 border-b border-slate-200 dark:border-zinc-800">
              <svg className="w-5 h-5 text-slate-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <input
                ref={inputRef}
                type="text"
                className="w-full bg-transparent border-none p-4 text-base text-slate-900 dark:text-white focus:outline-none placeholder-slate-400 dark:placeholder-zinc-500"
                placeholder="Pretraži lekcije, pojmove, vežbe..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={handleSearchKeyDown}
              />
              <button
                type="button"
                onClick={closePalette}
                className="text-[11px] font-mono font-bold bg-slate-100 dark:bg-zinc-800 text-slate-500 dark:text-zinc-400 px-2 py-1 rounded-md hover:bg-slate-200 dark:hover:bg-zinc-700 transition-colors cursor-pointer"
              >
                ESC
              </button>
            </div>

            <div className="max-h-[55vh] overflow-y-auto p-2">
              {filteredResults.length === 0 ? (
                <div className="p-8 text-center text-slate-500 dark:text-zinc-400 text-sm">
                  Nema rezultata za <span className="font-semibold text-slate-800 dark:text-white">&quot;{query}&quot;</span>.
                </div>
              ) : (
                <>
                  <div className="px-3 py-1.5 text-[10px] font-bold uppercase tracking-widest text-slate-400 dark:text-zinc-500">
                    {query.trim() === '' ? 'Brzi pristup' : `Rezultati (${filteredResults.length})`}
                  </div>
                  <ul className="space-y-0.5">
                    {filteredResults.map((result) => (
                      <li key={result.id || result.path}>
                        <button
                          type="button"
                          onClick={() => handleSelect(result.path)}
                          className="w-full flex items-center justify-between text-left px-3 py-2.5 hover:bg-indigo-50 dark:hover:bg-indigo-950/50 rounded-xl transition-colors group cursor-pointer"
                        >
                          <span className="text-sm font-medium text-slate-800 dark:text-zinc-200 group-hover:text-indigo-700 dark:group-hover:text-indigo-300">
                            {result.title}
                          </span>
                          <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md bg-slate-100 dark:bg-zinc-800 text-slate-500 dark:text-zinc-400">
                            {result.category}
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
