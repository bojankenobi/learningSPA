// src/components/CodePlayground.jsx
'use client';

import { useState, useEffect, useRef } from 'react';

// In-browser sample SQL database for instant classroom SQL simulations
const SAMPLE_SQL_DB = {
  ucenici: [
    { id: 1, ime: 'Ana Petrović', odeljenje: 'III-2', prosek: 4.92 },
    { id: 2, ime: 'Marko Jovanović', odeljenje: 'III-2', prosek: 4.35 },
    { id: 3, ime: 'Milica Nikolić', odeljenje: 'III-1', prosek: 4.85 },
    { id: 4, ime: 'Petar Đorđević', odeljenje: 'III-1', prosek: 3.90 },
    { id: 5, ime: 'Jovana Ilić', odeljenje: 'III-2', prosek: 4.65 },
    { id: 6, ime: 'Nikola Stojanović', odeljenje: 'III-3', prosek: 4.10 },
  ],
  ocene: [
    { id: 1, ucenik_id: 1, predmet: 'Java OOP', ocena: 5 },
    { id: 2, ucenik_id: 1, predmet: 'SQL', ocena: 5 },
    { id: 3, ucenik_id: 2, predmet: 'Java OOP', ocena: 4 },
    { id: 4, ucenik_id: 3, predmet: 'Veb Razvoj', ocena: 5 },
    { id: 5, ucenik_id: 5, predmet: 'Python', ocena: 5 },
    { id: 6, ucenik_id: 4, predmet: 'SQL', ocena: 4 },
  ],
  predmeti: [
    { id: 1, naziv: 'Primena računara', razred: 1, casova: 108 },
    { id: 2, naziv: 'Baze podataka (SQL)', razred: 3, casova: 72 },
    { id: 3, naziv: 'Veb programiranje', razred: 4, casova: 66 },
    { id: 4, naziv: 'Programske paradigme', razred: 4, casova: 99 },
  ],
};

function evalSingleCond(row, condStr) {
  const condMatch = condStr.trim().match(/^([\w.]+)\s*(=|!=|<>|>=|<=|>|<|LIKE)\s*(.+)$/i);
  if (!condMatch) return { ok: false, error: `Neispravan WHERE uslov: "${condStr}".` };
  const [, rawCol, opRaw, valRaw] = condMatch;
  const col = rawCol.includes('.') ? rawCol : rawCol;
  const shortCol = rawCol.includes('.') ? rawCol.split('.')[1] : rawCol;
  const cell = row[col] !== undefined ? row[col] : row[shortCol];
  if (cell === undefined) return { ok: true, pass: false };

  const op = opRaw.toUpperCase();
  const cleanedVal = valRaw.trim().replace(/^['"]|['"]$/g, '');
  const numVal = Number(cleanedVal);

  if (op === 'LIKE') {
    const regex = new RegExp('^' + cleanedVal.replace(/%/g, '.*').replace(/_/g, '.') + '$', 'i');
    return { ok: true, pass: regex.test(String(cell)) };
  }
  if (!Number.isNaN(numVal) && typeof cell === 'number') {
    if (op === '=') return { ok: true, pass: cell === numVal };
    if (op === '!=' || op === '<>') return { ok: true, pass: cell !== numVal };
    if (op === '>=') return { ok: true, pass: cell >= numVal };
    if (op === '<=') return { ok: true, pass: cell <= numVal };
    if (op === '>') return { ok: true, pass: cell > numVal };
    if (op === '<') return { ok: true, pass: cell < numVal };
  }
  if (op === '=') return { ok: true, pass: String(cell).toLowerCase() === cleanedVal.toLowerCase() };
  if (op === '!=' || op === '<>') return { ok: true, pass: String(cell).toLowerCase() !== cleanedVal.toLowerCase() };
  return { ok: true, pass: false };
}

function computeAgg(expr, groupRows) {
  const m = expr.trim().match(/^(COUNT|AVG|SUM|MIN|MAX)\((.+)\)$/i);
  if (!m) return null;
  const fn = m[1].toUpperCase();
  const arg = m[2].trim();
  if (fn === 'COUNT') return groupRows.length;
  const shortArg = arg.includes('.') ? arg.split('.')[1] : arg;
  const vals = groupRows
    .map((r) => Number(r[arg] !== undefined ? r[arg] : r[shortArg]))
    .filter((v) => !Number.isNaN(v));
  if (vals.length === 0) return null;
  if (fn === 'SUM') return Number(vals.reduce((a, b) => a + b, 0).toFixed(2));
  if (fn === 'AVG') return Number((vals.reduce((a, b) => a + b, 0) / vals.length).toFixed(2));
  if (fn === 'MIN') return Math.min(...vals);
  if (fn === 'MAX') return Math.max(...vals);
  return null;
}

function runInBrowserSql(rawQuery) {
  const clean = rawQuery.replace(/--.*$/gm, '').replace(/\s+/g, ' ').trim().replace(/;+$/, '').trim();
  if (!clean) return { error: 'Unesi SQL upit (npr. SELECT * FROM ucenici;).' };

  const match = clean.match(
    /^SELECT\s+(DISTINCT\s+)?(.+?)\s+FROM\s+(\w+)(?:\s+(?:INNER\s+)?JOIN\s+(\w+)\s+ON\s+([\w.]+)\s*=\s*([\w.]+))?(?:\s+WHERE\s+(.+?))?(?:\s+GROUP\s+BY\s+([\w.]+))?(?:\s+ORDER\s+BY\s+([\w.]+)(?:\s+(ASC|DESC))?)?(?:\s+LIMIT\s+(\d+))?$/i
  );

  if (!match) {
    return {
      error:
        'Podržana sintaksa: SELECT [DISTINCT] <kolone|*|COUNT(*)|AVG|SUM|MIN|MAX> FROM <ucenici|ocene|predmeti> [INNER JOIN ... ON ...] [WHERE ... AND/OR ...] [GROUP BY ...] [ORDER BY ... ASC|DESC] [LIMIT N].',
    };
  }

  const [, distinctFlag, selectPart, tableNameRaw, joinTableRaw, joinLeft, joinRight, wherePart, groupCol, orderCol, orderDir, limitRaw] = match;
  const tableName = tableNameRaw.toLowerCase();
  const source = SAMPLE_SQL_DB[tableName];
  if (!source) {
    return { error: `Tabela "${tableNameRaw}" ne postoji. Dostupne tabele: ucenici, ocene, predmeti.` };
  }

  let rows = source.map((r) => {
    const out = { ...r };
    Object.keys(r).forEach((k) => {
      out[`${tableName}.${k}`] = r[k];
    });
    return out;
  });

  if (joinTableRaw) {
    const joinTable = joinTableRaw.toLowerCase();
    const joinSrc = SAMPLE_SQL_DB[joinTable];
    if (!joinSrc) {
      return { error: `Tabela za JOIN "${joinTableRaw}" ne postoji.` };
    }
    const joined = [];
    for (const r1 of rows) {
      for (const r2 of joinSrc) {
        const merged = { ...r1, ...r2 };
        Object.keys(r2).forEach((k) => {
          merged[`${joinTable}.${k}`] = r2[k];
        });
        const lv = merged[joinLeft] !== undefined ? merged[joinLeft] : merged[joinLeft.split('.').pop()];
        const rv = merged[joinRight] !== undefined ? merged[joinRight] : merged[joinRight.split('.').pop()];
        if (lv !== undefined && lv === rv) {
          joined.push(merged);
        }
      }
    }
    rows = joined;
  }

  if (wherePart) {
    const orParts = wherePart.split(/\s+OR\s+/i);
    const filtered = [];
    for (const row of rows) {
      let rowMatch = false;
      for (const orClause of orParts) {
        const andParts = orClause.split(/\s+AND\s+/i);
        let andMatch = true;
        for (const c of andParts) {
          const res = evalSingleCond(row, c);
          if (!res.ok) return { error: res.error };
          if (!res.pass) {
            andMatch = false;
            break;
          }
        }
        if (andMatch) {
          rowMatch = true;
          break;
        }
      }
      if (rowMatch) filtered.push(row);
    }
    rows = filtered;
  }

  const rawCols = selectPart.trim() === '*' ? Object.keys(source[0]) : selectPart.split(',').map((c) => c.trim());
  const hasAgg = rawCols.some((c) => /^(COUNT|AVG|SUM|MIN|MAX)\(/i.test(c));

  if (groupCol || hasAgg) {
    const groups = new Map();
    if (groupCol) {
      const shortG = groupCol.includes('.') ? groupCol.split('.')[1] : groupCol;
      for (const r of rows) {
        const key = r[groupCol] !== undefined ? r[groupCol] : r[shortG];
        if (!groups.has(key)) groups.set(key, []);
        groups.get(key).push(r);
      }
    } else {
      groups.set('__all__', rows);
    }

    let aggRows = [];
    for (const [, gRows] of groups.entries()) {
      const obj = {};
      for (const c of rawCols) {
        if (/^(COUNT|AVG|SUM|MIN|MAX)\(/i.test(c)) {
          obj[c] = computeAgg(c, gRows);
        } else {
          const sc = c.includes('.') ? c.split('.')[1] : c;
          obj[c] = gRows[0] ? (gRows[0][c] !== undefined ? gRows[0][c] : gRows[0][sc]) : null;
        }
      }
      aggRows.push(obj);
    }
    if (limitRaw) aggRows = aggRows.slice(0, Number(limitRaw));
    return { columns: rawCols, rows: aggRows };
  }

  if (orderCol) {
    const dir = (orderDir || 'ASC').toUpperCase() === 'DESC' ? -1 : 1;
    const shortO = orderCol.includes('.') ? orderCol.split('.')[1] : orderCol;
    rows.sort((a, b) => {
      const va = a[orderCol] !== undefined ? a[orderCol] : a[shortO];
      const vb = b[orderCol] !== undefined ? b[orderCol] : b[shortO];
      if (va < vb) return -1 * dir;
      if (va > vb) return 1 * dir;
      return 0;
    });
  }

  let projected = rows.map((r) => {
    const obj = {};
    rawCols.forEach((c) => {
      const sc = c.includes('.') ? c.split('.')[1] : c;
      obj[c] = r[c] !== undefined ? r[c] : r[sc] !== undefined ? r[sc] : null;
    });
    return obj;
  });

  if (distinctFlag) {
    const seen = new Set();
    projected = projected.filter((r) => {
      const key = JSON.stringify(r);
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  }

  if (limitRaw) {
    projected = projected.slice(0, Number(limitRaw));
  }

  return { columns: rawCols, rows: projected };
}

const LANG_META = {
  python: { label: 'Python 3', dot: 'bg-sky-400', text: 'text-sky-200' },
  java: { label: 'Java 22', dot: 'bg-amber-400', text: 'text-amber-200' },
  c: { label: 'C (GCC)', dot: 'bg-violet-400', text: 'text-violet-200' },
  csharp: { label: 'C#', dot: 'bg-fuchsia-400', text: 'text-fuchsia-200' },
  php: { label: 'PHP 8.3', dot: 'bg-indigo-400', text: 'text-indigo-200' },
  haskell: { label: 'Haskell (FP)', dot: 'bg-purple-400', text: 'text-purple-200' },
  sql: { label: 'SQL Sandbox', dot: 'bg-emerald-400', text: 'text-emerald-200' },
};

export default function CodePlayground({
  mode = 'web',
  initialHtml = '<h1>Pozdrav svete!</h1>\n<p>Ovo je moj prvi kod.</p>',
  initialCss = 'h1 { color: #4f46e5; font-family: sans-serif; }',
  initialJs = 'console.log("Sistem spreman!");',
  initialCode = '',
  taskId = null,
  taskTitle = null,
  onSubmitHomework = null,
}) {
  const isSingleLang = ['python', 'java', 'c', 'csharp', 'php', 'haskell', 'sql'].includes(mode);

  const [html, setHtml] = useState(initialHtml);
  const [css, setCss] = useState(initialCss);
  const [js, setJs] = useState(initialJs);
  const [code, setCode] = useState(initialCode || initialJs);
  const [activeTab, setActiveTab] = useState(mode === 'console' ? 'js' : 'html');
  const [srcDoc, setSrcDoc] = useState('');
  const [logs, setLogs] = useState([]);

  // Runner state for Python / Java / C / C# / SQL
  const [isRunning, setIsRunning] = useState(false);
  const [runResult, setRunResult] = useState(null);
  const [sqlResult, setSqlResult] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitMsg, setSubmitMsg] = useState(null);

  const iframeRef = useRef(null);

  useEffect(() => {
    if (isSingleLang) return;
    const timeout = setTimeout(() => {
      if (mode === 'web') {
        setSrcDoc(`
          <html>
            <head><style>${css}</style></head>
            <body>${html}<script>${js}<\/script></body>
          </html>
        `);
      } else if (mode === 'console') {
        setLogs([]);
        setSrcDoc(`
          <html><body><script>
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
            try { ${js} } catch (err) { console.error(err.toString()); }
          <\/script></body></html>
        `);
      }
    }, 450);

    return () => clearTimeout(timeout);
  }, [html, css, js, mode, isSingleLang]);

  useEffect(() => {
    if (mode !== 'console') return;
    const handleMessage = (event) => {
      if (event.data && event.data.source === 'playground') {
        setLogs((prev) => [...prev, { type: event.data.type, msg: event.data.message }]);
      }
    };
    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [mode]);

  const handleReset = () => {
    setHtml(initialHtml);
    setCss(initialCss);
    setJs(initialJs);
    setCode(initialCode || initialJs);
    setLogs([]);
    setRunResult(null);
    setSqlResult(null);
  };

  const handleRunCode = async () => {
    if (mode === 'sql') {
      setSqlResult(runInBrowserSql(code));
      return;
    }

    setIsRunning(true);
    setRunResult(null);
    try {
      const res = await fetch('/api/execute', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ language: mode, code }),
      });
      const data = await res.json();
      if (!res.ok) {
        setRunResult({ stderr: data.error || 'Greška pri izvršavanju.', stdout: '', exitCode: 1 });
      } else {
        setRunResult(data);
      }
    } catch {
      setRunResult({ stderr: 'Mrežna greška pri pokretanju koda.', stdout: '', exitCode: 1 });
    } finally {
      setIsRunning(false);
    }
  };

  const handleSubmit = async () => {
    if (!onSubmitHomework) return;
    setSubmitting(true);
    setSubmitMsg(null);
    const payloadCode = isSingleLang
      ? code
      : mode === 'web'
        ? `<!-- HTML -->\n${html}\n\n/* CSS */\n${css}\n\n// JS\n${js}`
        : js;

    try {
      const res = await onSubmitHomework({
        taskId: taskId || 'custom',
        taskTitle: taskTitle || 'Zadatak',
        language: mode,
        code: payloadCode,
      });
      setSubmitMsg(res);
    } finally {
      setSubmitting(false);
    }
  };

  const tabs = isSingleLang
    ? [{ id: mode, label: LANG_META[mode].label, dot: LANG_META[mode].dot }]
    : mode === 'web'
      ? [
          { id: 'html', label: 'HTML', dot: 'bg-orange-400' },
          { id: 'css', label: 'CSS', dot: 'bg-sky-400' },
          { id: 'js', label: 'JS', dot: 'bg-amber-400' },
        ]
      : [{ id: 'js', label: 'JavaScript', dot: 'bg-amber-400' }];

  return (
    <div className="not-prose flex flex-col border border-slate-200 dark:border-zinc-800 overflow-hidden bg-zinc-950 h-full min-h-[480px]">
      {/* TOP TOOLBAR */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 bg-zinc-900 border-b border-zinc-800 shrink-0">
        <div className="flex items-center gap-1">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => !isSingleLang && setActiveTab(tab.id)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono font-semibold transition-all cursor-pointer ${
                isSingleLang || activeTab === tab.id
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
          {isSingleLang && (
            <button
              type="button"
              onClick={handleRunCode}
              disabled={isRunning}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white transition-colors cursor-pointer"
            >
              {isRunning ? 'Izvršavam...' : '▶ Pokreni kod'}
            </button>
          )}

          {onSubmitHomework && (
            <button
              type="button"
              onClick={handleSubmit}
              disabled={submitting}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white transition-colors cursor-pointer"
            >
              {submitting ? 'Predaja...' : 'Predaj domaći'}
            </button>
          )}

          <button
            type="button"
            onClick={handleReset}
            className="px-2.5 py-1.5 rounded-lg text-xs font-medium text-zinc-400 hover:text-white bg-zinc-800/80 hover:bg-zinc-700 border border-zinc-700/80 transition-colors cursor-pointer"
          >
            Resetuj
          </button>
        </div>
      </div>

      {submitMsg && (
        <div
          className={`px-4 py-2 text-xs font-medium border-b shrink-0 ${
            submitMsg.ok
              ? 'bg-emerald-950/60 text-emerald-300 border-emerald-800/60'
              : 'bg-rose-950/60 text-rose-300 border-rose-800/60'
          }`}
        >
          {submitMsg.message}
        </div>
      )}

      {/* EDITOR AREA */}
      <div className="h-1/2 bg-zinc-950 border-b border-zinc-800 flex flex-col">
        {isSingleLang ? (
          <textarea
            aria-label={`${mode} kod`}
            className={`w-full h-full p-4 bg-zinc-950 ${LANG_META[mode].text} font-mono text-sm leading-relaxed resize-none focus:outline-none`}
            value={code}
            onChange={(e) => setCode(e.target.value)}
            spellCheck="false"
          />
        ) : activeTab === 'html' && mode === 'web' ? (
          <textarea
            aria-label="HTML kod"
            className="w-full h-full p-4 bg-zinc-950 text-zinc-100 font-mono text-sm leading-relaxed resize-none focus:outline-none"
            value={html}
            onChange={(e) => setHtml(e.target.value)}
            spellCheck="false"
          />
        ) : activeTab === 'css' && mode === 'web' ? (
          <textarea
            aria-label="CSS kod"
            className="w-full h-full p-4 bg-zinc-950 text-sky-200 font-mono text-sm leading-relaxed resize-none focus:outline-none"
            value={css}
            onChange={(e) => setCss(e.target.value)}
            spellCheck="false"
          />
        ) : (
          <textarea
            aria-label="JavaScript kod"
            className="w-full h-full p-4 bg-zinc-950 text-amber-200 font-mono text-sm leading-relaxed resize-none focus:outline-none"
            value={js}
            onChange={(e) => setJs(e.target.value)}
            spellCheck="false"
          />
        )}
      </div>

      {/* OUTPUT AREA */}
      <div className="h-1/2 flex flex-col bg-white dark:bg-zinc-950 relative">
        <div className="flex items-center justify-between px-3 py-1.5 bg-slate-100 dark:bg-zinc-900 border-b border-slate-200 dark:border-zinc-800 shrink-0">
          <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
            {mode === 'web'
              ? 'Live Preview'
              : mode === 'sql'
                ? 'SQL Rezultat (Tabele: ucenici, ocene, predmeti)'
                : 'Konzola (Output)'}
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
        ) : mode === 'console' ? (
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
        ) : mode === 'sql' ? (
          <div className="w-full flex-1 bg-[#09090b] text-zinc-200 font-mono text-xs sm:text-sm p-4 overflow-auto">
            {!sqlResult ? (
              <span className="text-zinc-500">
                Klikni <b className="text-emerald-400">▶ Pokreni kod</b> da izvršiš SQL upit nad tabelama <code>ucenici</code>, <code>ocene</code> i <code>predmeti</code>.
              </span>
            ) : sqlResult.error ? (
              <div className="text-rose-400">{sqlResult.error}</div>
            ) : (
              <div>
                <div className="text-[11px] text-emerald-400 mb-2">
                  Vraćeno redova: {sqlResult.rows.length}
                </div>
                <table className="w-full text-left border-collapse border border-zinc-800">
                  <thead>
                    <tr className="bg-zinc-900">
                      {sqlResult.columns.map((col) => (
                        <th key={col} className="px-3 py-2 border border-zinc-800 text-emerald-300 font-bold">
                          {col}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {sqlResult.rows.map((row, rIdx) => (
                      <tr key={rIdx} className="border-t border-zinc-800 hover:bg-zinc-900/60">
                        {sqlResult.columns.map((col) => (
                          <td key={col} className="px-3 py-1.5 border border-zinc-800 text-zinc-200">
                            {row[col] === null ? 'NULL' : String(row[col])}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        ) : (
          <div className="w-full flex-1 bg-[#09090b] text-zinc-200 font-mono text-sm p-4 overflow-y-auto">
            {!runResult ? (
              <span className="text-zinc-500">
                Klikni <b className="text-emerald-400">▶ Pokreni kod</b> da kompajliraš i izvršiš {LANG_META[mode].label} program.
              </span>
            ) : (
              <div className="space-y-3">
                {runResult.stdout && (
                  <pre className="text-emerald-300 whitespace-pre-wrap">{runResult.stdout}</pre>
                )}
                {runResult.stderr && (
                  <pre className="text-rose-400 whitespace-pre-wrap">{runResult.stderr}</pre>
                )}
                {!runResult.stdout && !runResult.stderr && (
                  <span className="text-zinc-500 italic">Program se završio bez ispisa (exit code {runResult.exitCode}).</span>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
