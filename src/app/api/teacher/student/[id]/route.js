// src/app/api/teacher/student/[id]/route.js
import { NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import { getDb, ensureSchema, isDbConfigured } from '@/lib/db';

export async function GET(_req, { params }) {
  if (!isDbConfigured()) {
    return NextResponse.json({ error: 'NeonDB nije povezan.' }, { status: 503 });
  }
  const teacher = await getSessionUser();
  if (!teacher || teacher.role !== 'teacher') {
    return NextResponse.json({ error: 'Pristup dozvoljen samo profesorima.' }, { status: 403 });
  }

  try {
    await ensureSchema();
    const { id } = await params;
    const studentId = Number(id);
    if (!studentId) {
      return NextResponse.json({ error: 'Neispravan ID učenika.' }, { status: 400 });
    }

    const sql = getDb();
    const [student] = await sql`
      SELECT id, full_name, email, class_name, created_at
      FROM users
      WHERE id = ${studentId} AND role = 'student'
    `;
    if (!student) {
      return NextResponse.json({ error: 'Učenik nije pronađen.' }, { status: 404 });
    }

    const [completedLessons, quizAttempts, homeworkSubmissions, studentLogs, testSubmissions] =
      await Promise.all([
        sql`SELECT lesson_slug, completed_at FROM lesson_progress WHERE user_id = ${studentId} ORDER BY completed_at DESC`,
        sql`SELECT id, lesson_slug, quiz_title, score, max_score, created_at FROM quiz_attempts WHERE user_id = ${studentId} ORDER BY created_at DESC LIMIT 50`,
        sql`SELECT id, task_id, task_title, language, code, status, points, max_points, grade, teacher_comment, submitted_at, graded_at FROM homework_submissions WHERE user_id = ${studentId} ORDER BY submitted_at DESC`,
        sql`SELECT id, lesson_slug, entry_text, created_at FROM student_logs WHERE user_id = ${studentId} ORDER BY created_at DESC LIMIT 50`,
        sql`
          SELECT ts.id, ts.test_id, t.title AS test_title, ts.score, ts.max_score, ts.percentage, ts.suggested_grade, ts.submitted_at
          FROM test_submissions ts
          JOIN tests t ON t.id = ts.test_id
          WHERE ts.user_id = ${studentId}
          ORDER BY ts.submitted_at DESC
        `,
      ]);

    return NextResponse.json({
      student,
      completedLessons,
      quizAttempts,
      homeworkSubmissions,
      studentLogs,
      testSubmissions,
    });
  } catch (err) {
    console.error('Teacher student dossier error:', err);
    return NextResponse.json({ error: 'Greška pri učitavanju dosijea učenika.' }, { status: 500 });
  }
}
