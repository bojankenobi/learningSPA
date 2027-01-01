// src/app/api/tests/route.js
import { NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import { getDb, ensureSchema, isDbConfigured } from '@/lib/db';

export async function GET() {
  if (!isDbConfigured()) {
    return NextResponse.json({ tests: [], dbConfigured: false });
  }
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: 'Prijavi se da bi pristupio testovima.' }, { status: 401 });
  }

  try {
    await ensureSchema();
    const sql = getDb();

    if (user.role === 'teacher') {
      const tests = await sql`
        SELECT
          t.id, t.title, t.description, t.target_class, t.duration_minutes,
          t.access_pin, t.is_active, t.questions, t.created_at,
          (SELECT COUNT(*)::int FROM test_submissions ts WHERE ts.test_id = t.id) AS submission_count
        FROM tests t
        ORDER BY t.created_at DESC
      `;
      return NextResponse.json({ tests, role: 'teacher' });
    }

    // Student view: only active tests for their class (or 'SVA'), plus their own submission if done
    const studentClass = (user.class_name || '').toUpperCase();
    const rows = await sql`
      SELECT
        t.id, t.title, t.description, t.target_class, t.duration_minutes,
        (t.access_pin IS NOT NULL AND t.access_pin <> '') AS requires_pin,
        jsonb_array_length(t.questions) AS question_count,
        ts.id AS submission_id,
        ts.score,
        ts.max_score,
        ts.percentage,
        ts.suggested_grade,
        ts.submitted_at
      FROM tests t
      LEFT JOIN test_submissions ts ON ts.test_id = t.id AND ts.user_id = ${user.id}
      WHERE t.is_active = TRUE
        AND (UPPER(t.target_class) = 'SVA' OR UPPER(t.target_class) = ${studentClass})
      ORDER BY t.created_at DESC
    `;
    return NextResponse.json({ tests: rows, role: 'student' });
  } catch (err) {
    console.error('Tests GET error:', err);
    return NextResponse.json({ error: 'Greška pri učitavanju testova.' }, { status: 500 });
  }
}

export async function POST(req) {
  if (!isDbConfigured()) {
    return NextResponse.json({ error: 'NeonDB nije povezan.' }, { status: 503 });
  }
  const user = await getSessionUser();
  if (!user || user.role !== 'teacher') {
    return NextResponse.json({ error: 'Samo profesor može kreirati testove.' }, { status: 403 });
  }

  try {
    await ensureSchema();
    const body = await req.json();
    const title = String(body.title || '').trim();
    const questions = Array.isArray(body.questions) ? body.questions : [];
    if (!title || questions.length === 0) {
      return NextResponse.json({ error: 'Unesi naziv testa i bar jedno pitanje.' }, { status: 400 });
    }

    const sanitizedQuestions = questions.map((q, idx) => ({
      id: idx + 1,
      question: String(q.question || '').trim(),
      options: Array.isArray(q.options) ? q.options.map((o) => String(o).trim()) : [],
      correctIndex: Number(q.correctIndex) || 0,
      points: Math.max(1, Number(q.points) || 1),
    }));

    const sql = getDb();
    const [created] = await sql`
      INSERT INTO tests (title, description, target_class, duration_minutes, access_pin, is_active, questions, created_by)
      VALUES (
        ${title},
        ${String(body.description || '').trim()},
        ${String(body.targetClass || 'SVA').trim().toUpperCase()},
        ${Math.max(1, Number(body.durationMinutes) || 20)},
        ${String(body.accessPin || '').trim()},
        ${Boolean(body.isActive)},
        ${JSON.stringify(sanitizedQuestions)}::jsonb,
        ${user.id}
      )
      RETURNING id, title, target_class, duration_minutes, is_active, created_at
    `;
    return NextResponse.json({ test: created }, { status: 201 });
  } catch (err) {
    console.error('Tests POST error:', err);
    return NextResponse.json({ error: 'Greška pri kreiranju testa.' }, { status: 500 });
  }
}
