// src/app/api/tests/[id]/route.js
import { NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import { getDb, ensureSchema, isDbConfigured } from '@/lib/db';

export async function GET(req, { params }) {
  if (!isDbConfigured()) return NextResponse.json({ error: 'NeonDB nije povezan.' }, { status: 503 });
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: 'Prijavi se.' }, { status: 401 });

  try {
    await ensureSchema();
    const { id } = await params;
    const testId = Number(id);
    const sql = getDb();

    const [test] = await sql`SELECT * FROM tests WHERE id = ${testId}`;
    if (!test) return NextResponse.json({ error: 'Test nije pronađen.' }, { status: 404 });

    if (user.role === 'teacher') {
      const submissions = await sql`
        SELECT ts.id, ts.user_id, u.full_name, u.class_name, u.email, ts.score, ts.max_score, ts.percentage, ts.suggested_grade, ts.submitted_at
        FROM test_submissions ts
        JOIN users u ON u.id = ts.user_id
        WHERE ts.test_id = ${testId}
        ORDER BY ts.submitted_at DESC
      `;
      return NextResponse.json({ test, submissions });
    }

    // Student access check
    if (!test.is_active) {
      return NextResponse.json({ error: 'Test trenutno nije aktivan.' }, { status: 403 });
    }
    const { searchParams } = new URL(req.url);
    const pin = String(searchParams.get('pin') || '').trim();
    if (test.access_pin && test.access_pin !== pin) {
      return NextResponse.json({ error: 'Pogrešan PIN kod za test.' }, { status: 403 });
    }

    const [existing] = await sql`
      SELECT id, score, max_score, percentage, suggested_grade, submitted_at
      FROM test_submissions
      WHERE test_id = ${testId} AND user_id = ${user.id}
    `;
    if (existing) {
      return NextResponse.json({ alreadySubmitted: true, submission: existing });
    }

    // Strip correctIndex before sending questions to student!
    const safeQuestions = (test.questions || []).map((q) => ({
      id: q.id,
      question: q.question,
      options: q.options,
      points: q.points || 1,
    }));

    return NextResponse.json({
      test: {
        id: test.id,
        title: test.title,
        description: test.description,
        duration_minutes: test.duration_minutes,
        questions: safeQuestions,
      },
    });
  } catch (err) {
    console.error('Test GET error:', err);
    return NextResponse.json({ error: 'Greška pri učitavanju testa.' }, { status: 500 });
  }
}

export async function PATCH(req, { params }) {
  if (!isDbConfigured()) return NextResponse.json({ error: 'NeonDB nije povezan.' }, { status: 503 });
  const user = await getSessionUser();
  if (!user || user.role !== 'teacher') {
    return NextResponse.json({ error: 'Samo profesor može menjati test.' }, { status: 403 });
  }

  try {
    await ensureSchema();
    const { id } = await params;
    const body = await req.json();
    const sql = getDb();
    const [updated] = await sql`
      UPDATE tests
      SET is_active = ${Boolean(body.isActive)}
      WHERE id = ${Number(id)}
      RETURNING id, is_active
    `;
    return NextResponse.json({ test: updated });
  } catch (err) {
    console.error('Test PATCH error:', err);
    return NextResponse.json({ error: 'Greška pri izmeni statusa testa.' }, { status: 500 });
  }
}

export async function DELETE(_req, { params }) {
  if (!isDbConfigured()) return NextResponse.json({ error: 'NeonDB nije povezan.' }, { status: 503 });
  const user = await getSessionUser();
  if (!user || user.role !== 'teacher') {
    return NextResponse.json({ error: 'Samo profesor može brisati test.' }, { status: 403 });
  }

  try {
    await ensureSchema();
    const { id } = await params;
    const sql = getDb();
    await sql`DELETE FROM tests WHERE id = ${Number(id)}`;
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('Test DELETE error:', err);
    return NextResponse.json({ error: 'Greška pri brisanju testa.' }, { status: 500 });
  }
}
