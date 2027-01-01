// src/app/api/tests/[id]/submit/route.js
import { NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import { getDb, ensureSchema, isDbConfigured } from '@/lib/db';

function computeGrade(pct) {
  if (pct >= 88) return 5;
  if (pct >= 74) return 4;
  if (pct >= 60) return 3;
  if (pct >= 45) return 2;
  return 1;
}

export async function POST(req, { params }) {
  if (!isDbConfigured()) return NextResponse.json({ error: 'NeonDB nije povezan.' }, { status: 503 });
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: 'Prijavi se.' }, { status: 401 });

  try {
    await ensureSchema();
    const { id } = await params;
    const testId = Number(id);
    const { answers = [], pin = '' } = await req.json();

    const sql = getDb();
    const [test] = await sql`SELECT * FROM tests WHERE id = ${testId}`;
    if (!test || !test.is_active) {
      return NextResponse.json({ error: 'Test nije aktivan ili ne postoji.' }, { status: 403 });
    }
    if (test.access_pin && test.access_pin !== String(pin).trim()) {
      return NextResponse.json({ error: 'Neispravan PIN kod.' }, { status: 403 });
    }

    const questions = Array.isArray(test.questions) ? test.questions : [];
    let score = 0;
    let maxScore = 0;

    questions.forEach((q, idx) => {
      const pts = Number(q.points) || 1;
      maxScore += pts;
      if (Number(answers[idx]) === Number(q.correctIndex)) {
        score += pts;
      }
    });

    const percentage = maxScore > 0 ? Math.round((score / maxScore) * 100) : 0;
    const suggestedGrade = computeGrade(percentage);

    const [submission] = await sql`
      INSERT INTO test_submissions (test_id, user_id, answers, score, max_score, percentage, suggested_grade)
      VALUES (${testId}, ${user.id}, ${JSON.stringify(answers)}::jsonb, ${score}, ${maxScore}, ${percentage}, ${suggestedGrade})
      ON CONFLICT (test_id, user_id) DO NOTHING
      RETURNING id, score, max_score, percentage, suggested_grade, submitted_at
    `;

    if (!submission) {
      return NextResponse.json({ error: 'Već si predao ovaj test.' }, { status: 409 });
    }

    return NextResponse.json({ submission }, { status: 201 });
  } catch (err) {
    console.error('Test submit error:', err);
    return NextResponse.json({ error: 'Greška pri predaji testa.' }, { status: 500 });
  }
}
