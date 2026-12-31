// src/app/api/homework/route.js
import { NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import { getDb, ensureSchema, isDbConfigured } from '@/lib/db';

export async function GET() {
  if (!isDbConfigured()) return NextResponse.json({ submissions: [] });
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: 'Prijavi se.' }, { status: 401 });

  try {
    await ensureSchema();
    const sql = getDb();
    const submissions = await sql`
      SELECT id, task_id, task_title, language, code, status, points, max_points, grade, teacher_comment, submitted_at, graded_at
      FROM homework_submissions
      WHERE user_id = ${user.id}
      ORDER BY submitted_at DESC
      LIMIT 100
    `;
    return NextResponse.json({ submissions });
  } catch (err) {
    console.error('Homework GET error:', err);
    return NextResponse.json({ submissions: [] });
  }
}

export async function POST(req) {
  if (!isDbConfigured()) {
    return NextResponse.json(
      { error: 'NeonDB nije povezan na serveru. Dodaj DATABASE_URL da bi predaja domaćih radila.' },
      { status: 503 }
    );
  }
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: 'Moraš biti prijavljen da bi predao domaći zadatak.' }, { status: 401 });
  }

  try {
    await ensureSchema();
    const { taskId, taskTitle, language, code } = await req.json();
    const trimmedCode = String(code || '').trim();
    if (!taskId || !trimmedCode) {
      return NextResponse.json({ error: 'Kod ne sme biti prazan.' }, { status: 400 });
    }

    const sql = getDb();
    const [submission] = await sql`
      INSERT INTO homework_submissions (user_id, task_id, task_title, language, code, status, max_points)
      VALUES (${user.id}, ${String(taskId)}, ${String(taskTitle || taskId)}, ${String(language || 'web')}, ${trimmedCode.slice(0, 20000)}, 'submitted', 10)
      RETURNING id, task_id, task_title, language, status, submitted_at
    `;

    return NextResponse.json({ submission }, { status: 201 });
  } catch (err) {
    console.error('Homework POST error:', err);
    return NextResponse.json({ error: 'Greška pri predaji domaćeg.' }, { status: 500 });
  }
}
