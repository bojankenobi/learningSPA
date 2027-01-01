// src/app/api/lessons/route.js
import { NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import { getDb, ensureSchema, isDbConfigured } from '@/lib/db';
import { getAllLessonsFromDb } from '@/lib/lessons';

const CATEGORY_TITLES = {
  Java: 'OOP (Java)',
  SQL: 'Baze Podataka (SQL)',
  Frontend: 'Veb Razvoj',
  Python: 'Python i Algoritmi',
  C: 'C i C# Osnove',
  Git: 'Git i GitHub',
};

export async function GET(req) {
  const { searchParams } = new URL(req.url);
  const all = searchParams.get('all') === '1';
  const user = await getSessionUser();
  const includeUnpublished = all && user?.role === 'teacher';

  try {
    const lessons = await getAllLessonsFromDb({ includeUnpublished, user });
    return NextResponse.json({ lessons });
  } catch (err) {
    console.error('Lessons GET error:', err);
    return NextResponse.json({ error: 'Greška pri učitavanju lekcija.' }, { status: 500 });
  }
}

export async function POST(req) {
  if (!isDbConfigured()) {
    return NextResponse.json({ error: 'NeonDB nije povezan.' }, { status: 503 });
  }
  const user = await getSessionUser();
  if (!user || user.role !== 'teacher') {
    return NextResponse.json({ error: 'Samo profesor može dodavati lekcije.' }, { status: 403 });
  }

  try {
    await ensureSchema();
    const body = await req.json();
    const title = String(body.title || '').trim();
    const category = String(body.category || 'Python').trim();
    const categoryTitle = String(body.category_title || CATEGORY_TITLES[category] || category);
    const rawSlug = String(body.slug || title)
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');

    if (!title || !rawSlug) {
      return NextResponse.json({ error: 'Naslov i slug su obavezni.' }, { status: 400 });
    }

    const sql = getDb();
    const [created] = await sql`
      INSERT INTO lessons (
        slug, category, category_title, title, order_index,
        content_md, quizzes, sql_exercise, code_exercise, has_html_preview, published, updated_at
      )
      VALUES (
        ${rawSlug},
        ${category},
        ${categoryTitle},
        ${title},
        ${Number(body.order_index) || 100},
        ${String(body.content_md || '')},
        ${JSON.stringify(Array.isArray(body.quizzes) ? body.quizzes : [])}::jsonb,
        ${body.sql_exercise ? JSON.stringify(body.sql_exercise) : null}::jsonb,
        ${body.code_exercise ? JSON.stringify(body.code_exercise) : null}::jsonb,
        ${Boolean(body.has_html_preview)},
        ${body.published !== false},
        NOW()
      )
      ON CONFLICT (slug) DO UPDATE SET
        category = EXCLUDED.category,
        category_title = EXCLUDED.category_title,
        title = EXCLUDED.title,
        order_index = EXCLUDED.order_index,
        content_md = EXCLUDED.content_md,
        quizzes = EXCLUDED.quizzes,
        sql_exercise = EXCLUDED.sql_exercise,
        code_exercise = EXCLUDED.code_exercise,
        has_html_preview = EXCLUDED.has_html_preview,
        published = EXCLUDED.published,
        updated_at = NOW()
      RETURNING slug, category, category_title, title, order_index, published, updated_at
    `;

    return NextResponse.json({ lesson: created }, { status: 201 });
  } catch (err) {
    console.error('Lessons POST error:', err);
    return NextResponse.json({ error: 'Greška pri čuvanju lekcije.' }, { status: 500 });
  }
}
