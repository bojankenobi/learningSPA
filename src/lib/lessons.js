// src/lib/lessons.js
import { getDb, ensureSchema, isDbConfigured } from '@/lib/db';
import seedLessons from '@/data/seedLessons.json';

export async function getClassPermission(className) {
  if (!isDbConfigured() || !className) return null;
  await ensureSchema();
  const sql = getDb();
  const normalized = String(className).trim().toUpperCase();
  const [row] = await sql`
    SELECT class_name, allowed_categories, allowed_lessons, updated_at
    FROM class_permissions
    WHERE UPPER(class_name) = ${normalized}
  `;
  return row || null;
}

export function filterLessonsByPermission(lessons, permission) {
  if (!permission) return lessons;
  const allowedCats = Array.isArray(permission.allowed_categories) ? permission.allowed_categories : [];
  const allowedSlugs = Array.isArray(permission.allowed_lessons) ? permission.allowed_lessons : [];

  // If teacher explicitly configured this class with empty lists, return empty
  return lessons.filter((lesson) => {
    if (allowedSlugs.length > 0 && allowedSlugs.includes(lesson.slug)) return true;
    if (allowedCats.length > 0 && allowedCats.includes(lesson.category)) return true;
    return false;
  });
}

export async function getAllLessonsFromDb({ includeUnpublished = false, user = null } = {}) {
  let rows;
  if (!isDbConfigured()) {
    rows = includeUnpublished ? seedLessons : seedLessons.filter((l) => l.published !== false);
  } else {
    await ensureSchema();
    const sql = getDb();
    rows = includeUnpublished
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
  }

  // Enforce per-class curriculum access for logged-in students
  if (user && user.role === 'student' && user.class_name) {
    const permission = await getClassPermission(user.class_name);
    if (permission) {
      return filterLessonsByPermission(rows, permission);
    }
  }

  return rows;
}

export async function getLessonBySlug(slug, user = null) {
  let lesson;
  if (!isDbConfigured()) {
    lesson = seedLessons.find((l) => l.slug === slug) || null;
  } else {
    await ensureSchema();
    const sql = getDb();
    const [row] = await sql`
      SELECT slug, category, category_title, title, order_index, content_md, quizzes, sql_exercise, code_exercise, has_html_preview, published, updated_at
      FROM lessons
      WHERE slug = ${slug}
    `;
    lesson = row || null;
  }

  if (!lesson) return { lesson: null, locked: false };

  if (user && user.role === 'student' && user.class_name) {
    const permission = await getClassPermission(user.class_name);
    if (permission) {
      const allowed = filterLessonsByPermission([lesson], permission);
      if (allowed.length === 0) {
        return { lesson: null, locked: true };
      }
    }
  }

  return { lesson, locked: false };
}
