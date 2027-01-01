// src/app/api/execute/route.js
// Executes Python, Java, C, and C# code via Wandbox public compiler API (no API key needed)
import { NextResponse } from 'next/server';

const COMPILER_MAP = {
  python: { compiler: 'cpython-3.12.7', label: 'Python 3.12' },
  java: { compiler: 'openjdk-jdk-22+36', label: 'Java 22' },
  c: { compiler: 'gcc-13.2.0-c', label: 'GCC C' },
  csharp: { compiler: 'mono-6.12.0.199', label: 'C# (Mono)' },
  php: { compiler: 'php-8.3.12', label: 'PHP 8.3' },
  haskell: { compiler: 'ghc-9.10.1', label: 'Haskell (GHC)' },
};

export async function POST(req) {
  try {
    const { language, code, stdin = '' } = await req.json();
    const langKey = String(language || '').toLowerCase();
    const spec = COMPILER_MAP[langKey];

    if (!spec) {
      return NextResponse.json(
        { error: `Nepodržan jezik za serversko izvršavanje: ${langKey}` },
        { status: 400 }
      );
    }

    const sourceCode = String(code || '').slice(0, 15000);
    if (!sourceCode.trim()) {
      return NextResponse.json({ error: 'Kod je prazan.' }, { status: 400 });
    }

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 15000);

    try {
      const response = await fetch('https://wandbox.org/api/compile.json', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          compiler: spec.compiler,
          code: sourceCode,
          stdin: String(stdin || '').slice(0, 2000),
        }),
        signal: controller.signal,
      });

      if (!response.ok) {
        return NextResponse.json(
          { error: `Kompajler servis je vratio status ${response.status}. Pokušaj ponovo.` },
          { status: 502 }
        );
      }

      const data = await response.json();
      const stdout = data.program_output || '';
      const stderr = [data.compiler_error, data.program_error].filter(Boolean).join('\n');
      const exitCode = Number(data.status ?? 0);

      return NextResponse.json({
        language: spec.label,
        stdout,
        stderr,
        exitCode,
      });
    } finally {
      clearTimeout(timeout);
    }
  } catch (err) {
    const isTimeout = err?.name === 'AbortError';
    return NextResponse.json(
      {
        error: isTimeout
          ? 'Izvršavanje je isteklo (proveri da li imaš beskonačnu petlju).'
          : 'Greška pri komunikaciji sa kompajler servisom.',
      },
      { status: 504 }
    );
  }
}
