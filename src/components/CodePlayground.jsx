// src/components/CodePlayground.jsx
'use client';

import { useState, useEffect, useRef } from 'react';

export default function CodePlayground({
  mode = 'web',
  initialHtml = '<h1>Pozdrav svete!</h1>\n<p>Ovo je moj prvi kod.</p>',
  initialCss = 'h1 { color: #4f46e5; font-family: sans-serif; }',
  initialJs = 'console.log("Sistem spreman!");',
}) {
  const [html, setHtml] = useState(initialHtml);
  const [css, setCss] = useState(initialCss);
  const [js, setJs] = useState(initialJs);
  const [activeTab, setActiveTab] = useState(mode === 'console' ? 'js' : 'html');
  const [srcDoc, setSrcDoc] = useState('');
  const [logs, setLogs] = useState([]);

  const iframeRef = useRef(null);

  useEffect(() => {
    const timeout = setTimeout(() => {
      if (mode === 'web') {
        setSrcDoc(`
          <html>
            <head>
              <style>${css}</style>
            </head>
            <body>
              ${html}
              <script>${js}<\/script>
            </body>
          </html>
        `);
      } else if (mode === 'console') {
        setLogs([]);
        setSrcDoc(`
          <html>
            <body>
              <script>
                const originalLog = console.log;
                const originalError = console.error;
                console.log = function(...args) {
                  window.parent.postMessage({ source: 'playground', type: 'log', message: args.map(a => typeof a === 'object' ? JSON.stringify(a) : String(a)).join(' ') }, '*');
                  originalLog.apply(console, args);
                };
                console.error = function(...args) {
                  window.parent.postMessage({ source: 'playground', type: 'error', message: args.join(' ') }, '*');
                  originalError.apply(console, args);
                };
                window.onerror = function(msg) {
                  window.parent.postMessage({ source: 'playground', type: 'error', message: String(msg) }, '*');
                };
                try {
                  ${js}
                } catch (err) {
                  console.error(err.toString());
                }
              <\/script>
            </body>
          </html>
        `);
      }
    }, 450);

    return () => clearTimeout(timeout);
  }, [html, css, js, mode]);

  useEffect(() => {
    const handleMessage = (event) => {
      if (event.data && event.data.source === 'playground') {
        setLogs((prev) => [...prev, { type: event.data.type, msg: event.data.message }]);
      }
    };
    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, []);

  const handleReset = () => {
    setHtml(initialHtml);
    setCss(initialCss);
    setJs(initialJs);
    setLogs([]);
  };

  const tabs =
    mode === 'web'
      ? [
          { id: 'html', label: 'HTML', dot: 'bg-orange-400' },
          { id: 'css', label: 'CSS', dot: 'bg-sky-400' },
          { id: 'js', label: 'JS', dot: 'bg-amber-400' },
        ]
      : [{ id: 'js', label: 'JavaScript', dot: 'bg-amber-400' }];

  return (
    <div className="not-prose flex flex-col border border-slate-200 dark:border-zinc-800 rounded-none lg:rounded-none overflow-hidden bg-zinc-950 h-full min-h-[480px]">
      {/* TOP TOOLBAR */}
      <div className="flex items-center justify-between px-3 py-2 bg-zinc-900 border-b border-zinc-800 shrink-0">
        <div className="flex items-center gap-1">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono font-semibold transition-all cursor-pointer ${
                activeTab === tab.id
                  ? 'bg-zinc-800 text-white shadow-xs'
                  : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/50'
              }`}
            >
              <span className={`w-2 h-2 rounded-full ${tab.dot}`} />
              <span>{tab.label}</span>
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <span className="hidden sm:inline-flex items-center gap-1.5 text-[11px] font-mono text-emerald-400/90">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            Live
          </span>
          <button
            type="button"
            onClick={handleReset}
            className="px-2.5 py-1 rounded-md text-xs font-medium text-zinc-400 hover:text-white bg-zinc-800/80 hover:bg-zinc-700 border border-zinc-700/80 transition-colors cursor-pointer"
          >
            Resetuj
          </button>
        </div>
      </div>

      {/* EDITOR AREA */}
      <div className="h-1/2 bg-zinc-950 border-b border-zinc-800 flex flex-col">
        {activeTab === 'html' && mode === 'web' && (
          <textarea
            aria-label="HTML kod"
            className="w-full h-full p-4 bg-zinc-950 text-zinc-100 font-mono text-sm leading-relaxed resize-none focus:outline-none"
            value={html}
            onChange={(e) => setHtml(e.target.value)}
            spellCheck="false"
          />
        )}

        {activeTab === 'css' && mode === 'web' && (
          <textarea
            aria-label="CSS kod"
            className="w-full h-full p-4 bg-zinc-950 text-sky-200 font-mono text-sm leading-relaxed resize-none focus:outline-none"
            value={css}
            onChange={(e) => setCss(e.target.value)}
            spellCheck="false"
          />
        )}

        {activeTab === 'js' && (
          <textarea
            aria-label="JavaScript kod"
            className="w-full h-full p-4 bg-zinc-950 text-amber-200 font-mono text-sm leading-relaxed resize-none focus:outline-none"
            value={js}
            onChange={(e) => setJs(e.target.value)}
            spellCheck="false"
          />
        )}
      </div>

      {/* OUTPUT / CONSOLE AREA */}
      <div className="h-1/2 flex flex-col bg-white dark:bg-zinc-950 relative">
        <div className="flex items-center justify-between px-3 py-1.5 bg-slate-100 dark:bg-zinc-900 border-b border-slate-200 dark:border-zinc-800 shrink-0">
          <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
            {mode === 'web' ? 'Live Preview' : 'Konzola (Output)'}
          </span>
          {mode === 'console' && logs.length > 0 && (
            <button
              type="button"
              onClick={() => setLogs([])}
              className="text-[11px] font-mono text-zinc-400 hover:text-white cursor-pointer"
            >
              Očisti
            </button>
          )}
        </div>

        {mode === 'web' ? (
          <iframe
            ref={iframeRef}
            srcDoc={srcDoc}
            title="Live Preview"
            sandbox="allow-scripts"
            className="w-full flex-1 bg-white border-0"
          />
        ) : (
          <div className="w-full flex-1 bg-[#09090b] text-zinc-200 font-mono text-sm p-4 overflow-y-auto">
            <iframe ref={iframeRef} srcDoc={srcDoc} title="Console Runner" className="hidden" sandbox="allow-scripts" />
            {logs.length === 0 ? (
              <span className="text-zinc-600 italic">Nema ispisa u konzoli...</span>
            ) : (
              logs.map((log, index) => (
                <div
                  key={index}
                  className={`border-b border-zinc-800/80 py-1.5 ${
                    log.type === 'error' ? 'text-rose-400' : 'text-emerald-300'
                  }`}
                >
                  <span className="text-zinc-600 select-none mr-2">&gt;</span>
                  {log.msg}
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}
