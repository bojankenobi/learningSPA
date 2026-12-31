// src/app/api/teacher/grade/route.js
import { NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import { getDb, ensureSchema, isDbConfigured } from '@/lib/db';

export async function POST(req) {
  if (!isDbConfigured()) {
    return NextResponse.json({ error: 'NeonDB nije podešen.' }, { status: 503 });
  }
  const user = await getSessionUser();
  if (!user || user.role !== 'teacher') {
    return NextResponse.json({ error: 'Pristup dozvoljen samo profesorima.' }, { status: 403 });
  }

  try {
    await ensureSchema();
    const { submissionId, points, maxPoints, grade, teacherComment } = await req.json();
    const id = Number(submissionId);
    if (!id) return NextResponse.json({ error: 'Nedostaje ID rada.' }, { status: 400 });

    const parsedGrade = grade ? Math.min(5, Math.max(1, Number(grade))) : null;
    const parsedPoints = points !== '' && points !== null && points !== undefined ? Number(points) : null;
    const parsedMax = maxPoints ? Number(maxPoints) : 10;

    const sql = getDb();
    const [updated] = await sql`
      UPDATE homework_submissions
      SET
        status = 'graded',
        points = ${parsedPoints},
        max_points = ${parsedMax},
        grade = ${parsedGrade},
        teacher_comment = ${String(teacherComment || '').slice(0, 1000)},
        graded_at = NOW()
      WHERE id = ${id}
      RETURNING id, status, points, max_points, grade, teacher_comment, graded_at
    `;

    if (!updated) {
      return NextResponse.json({ error: 'Rad nije pronađen.' }, { status: 404 });
    }

    return NextResponse.json({ submission: updated });
  } catch (err) {
    console.error('Teacher grade error:', err);
    return NextResponse.json({ error: 'Greška pri ocenjivanju.' }, { status: 500 });
  }
}
