// src/hooks/useProgress.js
'use client';
import { useSyncExternalStore, useCallback } from 'react';

const STORAGE_KEY = 'skola_progres';
const PROGRESS_EVENT = 'skola-progres-updated';
const EMPTY_ARRAY = [];

let cachedRaw = null;
let cachedParsed = EMPTY_ARRAY;

const getSnapshot = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY) || '[]';
    if (raw === cachedRaw) return cachedParsed;
    const parsed = JSON.parse(raw);
    cachedRaw = raw;
    cachedParsed = Array.isArray(parsed) ? parsed : EMPTY_ARRAY;
    return cachedParsed;
  } catch {
    return EMPTY_ARRAY;
  }
};

const getServerSnapshot = () => EMPTY_ARRAY;

const subscribe = (callback) => {
  window.addEventListener(PROGRESS_EVENT, callback);
  window.addEventListener('storage', callback);
  return () => {
    window.removeEventListener(PROGRESS_EVENT, callback);
    window.removeEventListener('storage', callback);
  };
};

export function useProgress() {
  const completedLessons = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const toggleLesson = useCallback((slug) => {
    const current = getSnapshot();
    const isNowCompleted = !current.includes(slug);
    const next = isNowCompleted
      ? [...current, slug]
      : current.filter((s) => s !== slug);

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore storage errors
    }
    window.dispatchEvent(new Event(PROGRESS_EVENT));

    // Sync to NeonDB if logged in (silent fallback if guest/offline)
    fetch('/api/progress', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ slug, completed: isNowCompleted }),
    }).catch(() => {});
  }, []);

  return { completedLessons, toggleLesson };
}
