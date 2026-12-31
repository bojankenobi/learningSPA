// src/app/api/progress/route.js
import { NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import { getDb, ensureSchema, isDbConfigured } from '@/lib/db';

export async function GET() {
  if (!isDbConfigured()) return NextResponse.json({ completedLessons: [] });
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ completedLessons: [] });

  try {
    await ensureSchema();
    const sql = getDb();
    const rows = await sql`
      SELECT lesson_slug FROM lesson_progress WHERE user_id = ${user.id}
    `;
    return NextResponse.json({ completedLessons: rows.map((r) => r.lesson_slug) });
  } catch (err) {
    console.error('Progress GET error:', err);
    return NextResponse.json({ completedLessons: [] });
  }
}

export async function POST(req) {
  if (!isDbConfigured()) return NextResponse.json({ ok: false }, { status: 503 });
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: 'Nisi ulogovan.' }, { status: 401 });

  try {
    await ensureSchema();
    const { slug, completed } = await req.json();
    if (!slug) return NextResponse.json({ error: 'Nedostaje slug.' }, { status: 400 });

    const sql = getDb();
    if (completed) {
      await sql`
        INSERT INTO lesson_progress (user_id, lesson_slug)
        VALUES (${user.id}, ${slug})
        ON CONFLICT (user_id, lesson_slug) DO NOTHING
      `;
    } else {
      await sql`
        DELETE FROM lesson_progress
        WHERE user_id = ${user.id} AND lesson_slug = ${slug}
      `;
    }
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('Progress POST error:', err);
    return NextResponse.json({ error: 'Greška pri čuvanju napretka.' }, { status: 500 });
  }
}
