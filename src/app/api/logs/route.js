// src/app/api/logs/route.js
import { NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import { getDb, ensureSchema, isDbConfigured } from '@/lib/db';

export async function GET() {
  if (!isDbConfigured()) return NextResponse.json({ logs: [] });
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: 'Prijavi se.' }, { status: 401 });

  try {
    await ensureSchema();
    const sql = getDb();
    const logs = await sql`
      SELECT id, lesson_slug, entry_text, created_at
      FROM student_logs
      WHERE user_id = ${user.id}
      ORDER BY created_at DESC
      LIMIT 100
    `;
    return NextResponse.json({ logs });
  } catch (err) {
    console.error('Logs GET error:', err);
    return NextResponse.json({ logs: [] });
  }
}

export async function POST(req) {
  if (!isDbConfigured()) return NextResponse.json({ error: 'Baza nije povezana.' }, { status: 503 });
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: 'Prijavi se.' }, { status: 401 });

  try {
    await ensureSchema();
    const { entryText, lessonSlug } = await req.json();
    const text = String(entryText || '').trim();
    if (!text) return NextResponse.json({ error: 'Unesi belešku.' }, { status: 400 });

    const sql = getDb();
    const [log] = await sql`
      INSERT INTO student_logs (user_id, lesson_slug, entry_text)
      VALUES (${user.id}, ${String(lessonSlug || '')}, ${text.slice(0, 1000)})
      RETURNING id, lesson_slug, entry_text, created_at
    `;
    return NextResponse.json({ log }, { status: 201 });
  } catch (err) {
    console.error('Logs POST error:', err);
    return NextResponse.json({ error: 'Greška pri čuvanju dnevnika.' }, { status: 500 });
  }
}

export async function DELETE(req) {
  if (!isDbConfigured()) return NextResponse.json({ error: 'Baza nije povezana.' }, { status: 503 });
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: 'Prijavi se.' }, { status: 401 });

  try {
    await ensureSchema();
    const { searchParams } = new URL(req.url);
    const id = Number(searchParams.get('id'));
    if (!id) return NextResponse.json({ error: 'Nedostaje ID.' }, { status: 400 });

    const sql = getDb();
    await sql`DELETE FROM student_logs WHERE id = ${id} AND user_id = ${user.id}`;
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('Logs DELETE error:', err);
    return NextResponse.json({ error: 'Greška pri brisanju.' }, { status: 500 });
  }
}
