// src/app/podsetnik/page.js
'use client';

import { useState } from 'react';

const SHEETS = [
  {
    id: 'sql',
    title: 'SQL — Najčešći upiti',
    badge: 'SQL',
    color: 'text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-500/10 border-emerald-200 dark:border-emerald-500/30',
    code: `-- Osnovno čitanje i filtriranje
SELECT ime, prezime, prosek
FROM ucenici
WHERE odeljenje = 'III-2' AND prosek >= 4.5
ORDER BY prosek DESC;

-- Grupisanje i prosek po odeljenju
SELECT odeljenje, COUNT(*) AS broj, AVG(prosek) AS prosek
FROM ucenici
GROUP BY odeljenje
HAVING AVG(prosek) >= 4.0;

-- Spajanje dve tabele (JOIN)
SELECT u.ime, o.predmet, o.ocena
FROM ucenici u
INNER JOIN ocene o ON u.id = o.ucenik_id;`,
  },
  {
    id: 'python',
    title: 'Python — Brza sintaksa',
    badge: 'Python',
    color: 'text-sky-600 dark:text-sky-400 bg-sky-50 dark:bg-sky-500/10 border-sky-200 dark:border-sky-500/30',
    code: `# Promenljive, liste i rečnici
ocene = [5, 4, 5, 4]
prosek = sum(ocene) / len(ocene)
print(f"Prosek: {prosek:.2f}")

# Petlja i uslov
for i in range(1, 11):
    if i % 2 == 0:
        print(i)

# Funkcija
def status(bodovi):
    return "Položio" if bodovi >= 50 else "Pao"`,
  },
  {
    id: 'java',
    title: 'Java — Klasa i OOP šablon',
    badge: 'Java',
    color: 'text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-500/10 border-amber-200 dark:border-amber-500/30',
    code: `public class Ucenik {
    private String ime;
    private double prosek;

    public Ucenik(String ime, double prosek) {
        this.ime = ime;
        this.prosek = prosek;
    }

    public String getIme() { return ime; }
    public boolean jeOdlican() { return prosek >= 4.5; }
}`,
  },
  {
    id: 'web',
    title: 'CSS Flexbox & JS DOM',
    badge: 'Web',
    color: 'text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-500/10 border-indigo-200 dark:border-indigo-500/30',
    code: `/* Centriranje sa Flexbox-om */
.container {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 16px;
}

// Klik događaj u JavaScript-u
const btn = document.querySelector('#dugme');
btn.addEventListener('click', () => {
  alert('Uspešan klik!');
});`,
  },
  {
    id: 'c',
    title: 'C & C# — Petlje i ispis',
    badge: 'C / C#',
    color: 'text-violet-600 dark:text-violet-400 bg-violet-50 dark:bg-violet-500/10 border-violet-200 dark:border-violet-500/30',
    code: `// C primer
#include <stdio.h>
int main() {
    for (int i = 1; i <= 5; i++) printf("%d ", i);
    return 0;
}

// C# primer
using System;
class Program {
    static void Main() => Console.WriteLine("Zdravo C#!");
}`,
  },
  {
    id: 'git',
    title: 'Git & GitHub — Osnovni tok',
    badge: 'Git',
    color: 'text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-500/10 border-rose-200 dark:border-rose-500/30',
    code: `git status
git add .
git commit -m "Dodato rešenje domaćeg zadatka"
git push origin main

# Nova grana
git checkout -b vezba-1`,
  },
];

export default function PodsetnikPage() {
  const [copiedId, setCopiedId] = useState(null);

  const handleCopy = (id, code) => {
    navigator.clipboard?.writeText(code);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1800);
  };

  return (
    <div className="pb-16 animate-fadeIn">
      <div className="mb-8">
        <div className="text-xs font-bold uppercase tracking-widest text-indigo-600 dark:text-indigo-400 mb-2">
          Brza referenca
        </div>
        <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
          Brzi podsetnik (Cheat Sheets)
        </h1>
        <p className="text-sm text-slate-500 dark:text-zinc-400 mt-1">
          Najvažnije naredbe i šabloni za čas, domaći i kontrolni — klikni Kopiraj i isprobaj u Laboratoriji koda.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {SHEETS.map((sheet) => (
          <div
            key={sheet.id}
            className="bg-white dark:bg-zinc-900/80 border border-slate-200 dark:border-zinc-800 rounded-2xl overflow-hidden shadow-xs flex flex-col"
          >
            <div className="px-5 py-3.5 border-b border-slate-200 dark:border-zinc-800 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className={`text-[11px] font-mono font-bold px-2.5 py-0.5 rounded-full border ${sheet.color}`}>
                  {sheet.badge}
                </span>
                <h2 className="font-bold text-sm sm:text-base text-slate-900 dark:text-white">
                  {sheet.title}
                </h2>
              </div>

              <button
                type="button"
                onClick={() => handleCopy(sheet.id, sheet.code)}
                className="px-2.5 py-1 rounded-lg text-xs font-mono font-semibold bg-slate-100 dark:bg-zinc-800 hover:bg-indigo-600 hover:text-white text-slate-600 dark:text-zinc-300 transition-colors cursor-pointer"
              >
                {copiedId === sheet.id ? 'Kopirano ✓' : 'Kopiraj'}
              </button>
            </div>
            <pre className="p-4 bg-zinc-950 text-zinc-200 font-mono text-xs sm:text-sm overflow-x-auto flex-1 leading-relaxed">
              <code>{sheet.code}</code>
            </pre>
          </div>
        ))}
      </div>
    </div>
  );
}
