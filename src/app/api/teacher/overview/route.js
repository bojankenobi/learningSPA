// src/app/api/teacher/overview/route.js
import { NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import { getDb, ensureSchema, isDbConfigured } from '@/lib/db';

export async function GET() {
  if (!isDbConfigured()) {
    return NextResponse.json({ error: 'NeonDB (DATABASE_URL) nije podešen.' }, { status: 503 });
  }
  const user = await getSessionUser();
  if (!user || user.role !== 'teacher') {
    return NextResponse.json({ error: 'Pristup dozvoljen samo profesorima.' }, { status: 403 });
  }

  try {
    await ensureSchema();
    const sql = getDb();

    const students = await sql`
      SELECT
        u.id,
        u.full_name,
        u.email,
        u.class_name,
        u.created_at,
        (SELECT COUNT(*)::int FROM lesson_progress lp WHERE lp.user_id = u.id) AS completed_lessons,
        (SELECT COUNT(*)::int FROM quiz_attempts qa WHERE qa.user_id = u.id) AS quiz_count,
        (SELECT COALESCE(SUM(qa.score), 0)::int FROM quiz_attempts qa WHERE qa.user_id = u.id) AS quiz_score_sum,
        (SELECT COALESCE(SUM(qa.max_score), 0)::int FROM quiz_attempts qa WHERE qa.user_id = u.id) AS quiz_max_sum,
        (SELECT COUNT(*)::int FROM homework_submissions hw WHERE hw.user_id = u.id) AS homework_count,
        (SELECT COALESCE(ROUND(AVG(hw.grade)::numeric, 2), 0) FROM homework_submissions hw WHERE hw.user_id = u.id AND hw.grade IS NOT NULL) AS avg_grade,
        (SELECT COALESCE(SUM(hw.points), 0)::int FROM homework_submissions hw WHERE hw.user_id = u.id AND hw.points IS NOT NULL) AS total_points,
        (SELECT COUNT(*)::int FROM student_logs sl WHERE sl.user_id = u.id) AS log_count
      FROM users u
      WHERE u.role = 'student'
      ORDER BY u.class_name ASC, u.full_name ASC
    `;

    const submissions = await sql`
      SELECT
        hw.id,
        hw.user_id,
        u.full_name AS student_name,
        u.class_name,
        hw.task_id,
        hw.task_title,
        hw.language,
        hw.code,
        hw.status,
        hw.points,
        hw.max_points,
        hw.grade,
        hw.teacher_comment,
        hw.submitted_at,
        hw.graded_at
      FROM homework_submissions hw
      JOIN users u ON u.id = hw.user_id
      ORDER BY (hw.status = 'submitted') DESC, hw.submitted_at DESC
      LIMIT 200
    `;

    return NextResponse.json({ students, submissions });
  } catch (err) {
    console.error('Teacher overview error:', err);
    return NextResponse.json({ error: 'Greška pri učitavanju podataka.' }, { status: 500 });
  }
}
