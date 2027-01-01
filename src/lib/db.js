// src/lib/db.js
import { neon } from '@neondatabase/serverless';
import seedLessons from '@/data/seedLessons.json';

export function isDbConfigured() {
  return Boolean(process.env.DATABASE_URL);
}

export function getDb() {
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error('DATABASE_URL nije podešen u Environment Variables.');
  }
  return neon(url);
}

let schemaInitialized = false;

export async function ensureSchema() {
  if (schemaInitialized || !isDbConfigured()) return;
  const sql = getDb();

  await sql`
    CREATE TABLE IF NOT EXISTS users (
      id SERIAL PRIMARY KEY,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      full_name TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'student' CHECK (role IN ('student', 'teacher')),
      class_name TEXT DEFAULT '',
      approved BOOLEAN NOT NULL DEFAULT TRUE,
      is_super_admin BOOLEAN NOT NULL DEFAULT FALSE,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;

  // Safe migration for existing databases
  await sql`ALTER TABLE users ADD COLUMN IF NOT EXISTS approved BOOLEAN NOT NULL DEFAULT TRUE`;
  await sql`ALTER TABLE users ADD COLUMN IF NOT EXISTS is_super_admin BOOLEAN NOT NULL DEFAULT FALSE`;

  await sql`
    CREATE TABLE IF NOT EXISTS lessons (
      slug TEXT PRIMARY KEY,
      category TEXT NOT NULL,
      category_title TEXT NOT NULL,
      title TEXT NOT NULL,
      order_index INTEGER NOT NULL DEFAULT 100,
      content_md TEXT NOT NULL DEFAULT '',
      quizzes JSONB NOT NULL DEFAULT '[]'::jsonb,
      sql_exercise JSONB,
      code_exercise JSONB,
      has_html_preview BOOLEAN NOT NULL DEFAULT FALSE,
      published BOOLEAN NOT NULL DEFAULT TRUE,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS lesson_progress (
      id SERIAL PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      lesson_slug TEXT NOT NULL,
      completed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      UNIQUE(user_id, lesson_slug)
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS quiz_attempts (
      id SERIAL PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      lesson_slug TEXT NOT NULL,
      quiz_title TEXT NOT NULL,
      score INTEGER NOT NULL DEFAULT 0,
      max_score INTEGER NOT NULL DEFAULT 1,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS homework_submissions (
      id SERIAL PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      task_id TEXT NOT NULL,
      task_title TEXT NOT NULL,
      language TEXT NOT NULL DEFAULT 'web',
      code TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'submitted' CHECK (status IN ('submitted', 'graded')),
      points INTEGER,
      max_points INTEGER NOT NULL DEFAULT 10,
      grade INTEGER CHECK (grade IS NULL OR (grade >= 1 AND grade <= 5)),
      teacher_comment TEXT DEFAULT '',
      submitted_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      graded_at TIMESTAMPTZ
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS student_logs (
      id SERIAL PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      lesson_slug TEXT DEFAULT '',
      entry_text TEXT NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS tests (
      id SERIAL PRIMARY KEY,
      title TEXT NOT NULL,
      description TEXT DEFAULT '',
      target_class TEXT NOT NULL DEFAULT 'SVA',
      duration_minutes INTEGER NOT NULL DEFAULT 20,
      access_pin TEXT DEFAULT '',
      is_active BOOLEAN NOT NULL DEFAULT FALSE,
      questions JSONB NOT NULL DEFAULT '[]'::jsonb,
      created_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS test_submissions (
      id SERIAL PRIMARY KEY,
      test_id INTEGER NOT NULL REFERENCES tests(id) ON DELETE CASCADE,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      answers JSONB NOT NULL DEFAULT '[]'::jsonb,
      score INTEGER NOT NULL DEFAULT 0,
      max_score INTEGER NOT NULL DEFAULT 0,
      percentage INTEGER NOT NULL DEFAULT 0,
      suggested_grade INTEGER NOT NULL DEFAULT 1,
      submitted_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      UNIQUE(test_id, user_id)
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS class_permissions (
      class_name TEXT PRIMARY KEY,
      allowed_categories JSONB NOT NULL DEFAULT '[]'::jsonb,
      allowed_lessons JSONB NOT NULL DEFAULT '[]'::jsonb,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;

  // Auto-seed initial 22 lessons into NeonDB once if lessons table is empty
  const [{ count }] = await sql`SELECT COUNT(*)::int AS count FROM lessons`;
  if (count === 0) {
    for (const lesson of seedLessons) {
      await sql`
        INSERT INTO lessons (
          slug, category, category_title, title, order_index,
          content_md, quizzes, sql_exercise, code_exercise, has_html_preview, published
        )
        VALUES (
          ${lesson.slug},
          ${lesson.category},
          ${lesson.category_title},
          ${lesson.title},
          ${lesson.order_index},
          ${lesson.content_md},
          ${JSON.stringify(lesson.quizzes || [])}::jsonb,
          ${lesson.sql_exercise ? JSON.stringify(lesson.sql_exercise) : null}::jsonb,
          ${lesson.code_exercise ? JSON.stringify(lesson.code_exercise) : null}::jsonb,
          ${Boolean(lesson.has_html_preview)},
          ${lesson.published !== false}
        )
        ON CONFLICT (slug) DO NOTHING
      `;
    }
  }

  schemaInitialized = true;
}
