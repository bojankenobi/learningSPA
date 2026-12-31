// src/components/TableOfContents.jsx
'use client';

import React, { useEffect, useState } from 'react';

export default function TableOfContents() {
  const [headings, setHeadings] = useState([]);
  const [activeId, setActiveId] = useState('');

  useEffect(() => {
    const elements = Array.from(document.querySelectorAll('article h2, article h3'));

    const headingData = elements.map((elem, idx) => {
      if (!elem.id) {
        elem.id =
          elem.innerText
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/(^-|-$)/g, '') || `section-${idx}`;
      }
      return {
        id: elem.id,
        text: elem.innerText,
        level: elem.nodeName,
      };
    });

    const rafId = requestAnimationFrame(() => {
      setHeadings(headingData);
    });

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveId(entry.target.id);
          }
        });
      },
      { rootMargin: '-15% 0px -75% 0px' }
    );

    elements.forEach((elem) => observer.observe(elem));
    return () => {
      cancelAnimationFrame(rafId);
      observer.disconnect();
    };
  }, []);

  if (headings.length === 0) return null;

  return (
    <nav className="sticky top-24 hidden xl:block w-60 pl-5 border-l border-slate-200 dark:border-zinc-800 self-start max-h-[calc(100vh-8rem)] overflow-y-auto shrink-0">
      <h4 className="text-[11px] font-bold text-slate-400 dark:text-zinc-500 uppercase tracking-widest mb-3">
        U ovoj lekciji
      </h4>
      <ul className="space-y-2 text-[13px]">
        {headings.map((heading) => {
          const isActive = activeId === heading.id;
          return (
            <li key={heading.id} className={heading.level === 'H3' ? 'pl-3' : ''}>
              <a
                href={`#${heading.id}`}
                className={`block py-0.5 transition-colors leading-snug ${
                  isActive
                    ? 'text-indigo-600 dark:text-indigo-400 font-semibold'
                    : 'text-slate-500 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-zinc-100'
                }`}
              >
                {heading.text}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
