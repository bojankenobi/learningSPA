// src/app/api/quiz/route.js
import { NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import { getDb, ensureSchema, isDbConfigured } from '@/lib/db';

export async function GET() {
  if (!isDbConfigured()) return NextResponse.json({ attempts: [] });
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ attempts: [] });

  try {
    await ensureSchema();
    const sql = getDb();
    const attempts = await sql`
      SELECT id, lesson_slug, quiz_title, score, max_score, created_at
      FROM quiz_attempts
      WHERE user_id = ${user.id}
      ORDER BY created_at DESC
      LIMIT 50
    `;
    return NextResponse.json({ attempts });
  } catch (err) {
    console.error('Quiz GET error:', err);
    return NextResponse.json({ attempts: [] });
  }
}

export async function POST(req) {
  if (!isDbConfigured()) return NextResponse.json({ ok: false });
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ ok: false });

  try {
    await ensureSchema();
    const { lessonSlug, quizTitle, score, maxScore } = await req.json();
    const sql = getDb();
    await sql`
      INSERT INTO quiz_attempts (user_id, lesson_slug, quiz_title, score, max_score)
      VALUES (${user.id}, ${String(lessonSlug || '')}, ${String(quizTitle || 'Kviz')}, ${Number(score) || 0}, ${Number(maxScore) || 1})
    `;
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('Quiz POST error:', err);
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
