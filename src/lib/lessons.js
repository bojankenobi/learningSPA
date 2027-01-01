// src/lib/lessons.js
import { getDb, ensureSchema, isDbConfigured } from '@/lib/db';
import seedLessons from '@/data/seedLessons.json';

export async function getAllLessonsFromDb({ includeUnpublished = false } = {}) {
  if (!isDbConfigured()) {
    return includeUnpublished ? seedLessons : seedLessons.filter((l) => l.published !== false);
  }

  await ensureSchema();
  const sql = getDb();
  const rows = includeUnpublished
    ? await sql`
        SELECT slug, category, category_title, title, order_index, published, updated_at
        FROM lessons
        ORDER BY order_index ASC, slug ASC
      `
    : await sql`
        SELECT slug, category, category_title, title, order_index, published, updated_at
        FROM lessons
        WHERE published = TRUE
        ORDER BY order_index ASC, slug ASC
      `;
  return rows;
}

export async function getLessonBySlug(slug) {
  if (!isDbConfigured()) {
    return seedLessons.find((l) => l.slug === slug) || null;
  }

  await ensureSchema();
  const sql = getDb();
  const [lesson] = await sql`
    SELECT slug, category, category_title, title, order_index, content_md, quizzes, sql_exercise, code_exercise, has_html_preview, published, updated_at
    FROM lessons
    WHERE slug = ${slug}
  `;
  return lesson || null;
}
