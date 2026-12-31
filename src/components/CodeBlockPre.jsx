// src/components/CodeBlockPre.jsx
'use client';

import { useState, useRef } from 'react';

export default function CodeBlockPre({ children, ...props }) {
  const preRef = useRef(null);
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    const text = preRef.current?.innerText || '';
    if (!text) return;
    navigator.clipboard?.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="relative group my-6">
      <button
        type="button"
        onClick={handleCopy}
        aria-label="Kopiraj kod"
        className="absolute top-2.5 right-2.5 z-10 px-2.5 py-1 rounded-md text-[11px] font-mono font-semibold bg-zinc-800/90 hover:bg-zinc-700 text-zinc-300 hover:text-white border border-zinc-700/80 opacity-0 group-hover:opacity-100 focus:opacity-100 transition-all cursor-pointer"
      >
        {copied ? 'Kopirano ✓' : 'Kopiraj'}
      </button>
      <pre ref={preRef} {...props}>
        {children}
      </pre>
    </div>
  );
}
