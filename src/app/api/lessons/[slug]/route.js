// src/app/api/lessons/[slug]/route.js
import { NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import { getDb, ensureSchema, isDbConfigured } from '@/lib/db';
import { getLessonBySlug } from '@/lib/lessons';

export async function GET(_req, { params }) {
  const { slug } = await params;
  try {
    const user = await getSessionUser();
    const { lesson, locked } = await getLessonBySlug(slug, user);
    if (locked) {
      return NextResponse.json({ error: 'Ova lekcija nije otključana za tvoje odeljenje.' }, { status: 403 });
    }
    if (!lesson) {
      return NextResponse.json({ error: 'Lekcija nije pronađena.' }, { status: 404 });
    }
    return NextResponse.json({ lesson });
  } catch (err) {
    console.error('Lesson GET error:', err);
    return NextResponse.json({ error: 'Greška pri učitavanju lekcije.' }, { status: 500 });
  }
}

export async function DELETE(_req, { params }) {
  if (!isDbConfigured()) {
    return NextResponse.json({ error: 'NeonDB nije povezan.' }, { status: 503 });
  }
  const user = await getSessionUser();
  if (!user || user.role !== 'teacher') {
    return NextResponse.json({ error: 'Samo profesor može brisati lekcije.' }, { status: 403 });
  }

  try {
    await ensureSchema();
    const { slug } = await params;
    const sql = getDb();
    await sql`DELETE FROM lessons WHERE slug = ${slug}`;
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('Lesson DELETE error:', err);
    return NextResponse.json({ error: 'Greška pri brisanju lekcije.' }, { status: 500 });
  }
}
