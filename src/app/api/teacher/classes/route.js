// src/app/api/teacher/classes/route.js
import { NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import { getDb, ensureSchema, isDbConfigured } from '@/lib/db';

export async function GET() {
  if (!isDbConfigured()) {
    return NextResponse.json({ error: 'NeonDB nije povezan.' }, { status: 503 });
  }
  const user = await getSessionUser();
  if (!user || user.role !== 'teacher') {
    return NextResponse.json({ error: 'Pristup dozvoljen samo profesorima.' }, { status: 403 });
  }

  try {
    await ensureSchema();
    const sql = getDb();

    const [permissions, studentClasses] = await Promise.all([
      sql`SELECT class_name, allowed_categories, allowed_lessons, updated_at FROM class_permissions ORDER BY class_name ASC`,
      sql`SELECT DISTINCT UPPER(class_name) AS class_name FROM users WHERE role = 'student' AND class_name <> '' ORDER BY class_name ASC`,
    ]);

    return NextResponse.json({
      permissions,
      detectedClasses: studentClasses.map((r) => r.class_name),
    });
  } catch (err) {
    console.error('Teacher classes GET error:', err);
    return NextResponse.json({ error: 'Greška pri učitavanju odeljenja.' }, { status: 500 });
  }
}

export async function POST(req) {
  if (!isDbConfigured()) {
    return NextResponse.json({ error: 'NeonDB nije povezan.' }, { status: 503 });
  }
  const user = await getSessionUser();
  if (!user || user.role !== 'teacher') {
    return NextResponse.json({ error: 'Samo profesor može menjati pristup odeljenjima.' }, { status: 403 });
  }

  try {
    await ensureSchema();
    const body = await req.json();
    const className = String(body.className || '').trim().toUpperCase();
    if (!className) {
      return NextResponse.json({ error: 'Unesi naziv odeljenja (npr. III-2).' }, { status: 400 });
    }

    const allowedCategories = Array.isArray(body.allowedCategories) ? body.allowedCategories : [];
    const allowedLessons = Array.isArray(body.allowedLessons) ? body.allowedLessons : [];

    const sql = getDb();
    const [saved] = await sql`
      INSERT INTO class_permissions (class_name, allowed_categories, allowed_lessons, updated_at)
      VALUES (
        ${className},
        ${JSON.stringify(allowedCategories)}::jsonb,
        ${JSON.stringify(allowedLessons)}::jsonb,
        NOW()
      )
      ON CONFLICT (class_name) DO UPDATE SET
        allowed_categories = EXCLUDED.allowed_categories,
        allowed_lessons = EXCLUDED.allowed_lessons,
        updated_at = NOW()
      RETURNING class_name, allowed_categories, allowed_lessons, updated_at
    `;

    return NextResponse.json({ permission: saved });
  } catch (err) {
    console.error('Teacher classes POST error:', err);
    return NextResponse.json({ error: 'Greška pri čuvanju pristupa za odeljenje.' }, { status: 500 });
  }
}

export async function DELETE(req) {
  if (!isDbConfigured()) {
    return NextResponse.json({ error: 'NeonDB nije povezan.' }, { status: 503 });
  }
  const user = await getSessionUser();
  if (!user || user.role !== 'teacher') {
    return NextResponse.json({ error: 'Samo profesor može brisati pravila.' }, { status: 403 });
  }

  try {
    await ensureSchema();
    const { searchParams } = new URL(req.url);
    const className = String(searchParams.get('className') || '').trim().toUpperCase();
    if (!className) return NextResponse.json({ error: 'Nedostaje odeljenje.' }, { status: 400 });

    const sql = getDb();
    await sql`DELETE FROM class_permissions WHERE UPPER(class_name) = ${className}`;
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('Teacher classes DELETE error:', err);
    return NextResponse.json({ error: 'Greška pri brisanju pravila.' }, { status: 500 });
  }
}
