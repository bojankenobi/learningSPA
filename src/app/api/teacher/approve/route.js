// src/app/api/teacher/approve/route.js
import { NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import { getDb, ensureSchema, isDbConfigured } from '@/lib/db';

async function verifySuperAdmin(sessionUser) {
  if (!sessionUser || sessionUser.role !== 'teacher') return false;
  const sql = getDb();
  const [row] = await sql`SELECT is_super_admin FROM users WHERE id = ${sessionUser.id}`;
  return Boolean(row?.is_super_admin);
}

export async function GET() {
  if (!isDbConfigured()) return NextResponse.json({ error: 'NeonDB nije povezan.' }, { status: 503 });
  const user = await getSessionUser();
  if (!user || user.role !== 'teacher') {
    return NextResponse.json({ error: 'Pristup odbijen.' }, { status: 403 });
  }

  try {
    await ensureSchema();
    const isAdmin = await verifySuperAdmin(user);
    if (!isAdmin) {
      return NextResponse.json({ isSuperAdmin: false, teachers: [] });
    }

    const sql = getDb();
    const teachers = await sql`
      SELECT id, full_name, email, approved, is_super_admin, created_at
      FROM users
      WHERE role = 'teacher'
      ORDER BY approved ASC, created_at DESC
    `;
    return NextResponse.json({ isSuperAdmin: true, teachers });
  } catch (err) {
    console.error('Teacher approve GET error:', err);
    return NextResponse.json({ error: 'Greška pri učitavanju profesora.' }, { status: 500 });
  }
}

export async function POST(req) {
  if (!isDbConfigured()) return NextResponse.json({ error: 'NeonDB nije povezan.' }, { status: 503 });
  const user = await getSessionUser();
  if (!(await verifySuperAdmin(user))) {
    return NextResponse.json({ error: 'Samo glavni administrator može odobravati profesore.' }, { status: 403 });
  }

  try {
    await ensureSchema();
    const { teacherId, action } = await req.json();
    const id = Number(teacherId);
    if (!id || id === user.id) {
      return NextResponse.json({ error: 'Neispravan ID profesora.' }, { status: 400 });
    }

    const sql = getDb();
    if (action === 'approve') {
      await sql`UPDATE users SET approved = TRUE WHERE id = ${id} AND role = 'teacher'`;
    } else if (action === 'reject') {
      await sql`DELETE FROM users WHERE id = ${id} AND role = 'teacher' AND is_super_admin = FALSE`;
    }
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('Teacher approve POST error:', err);
    return NextResponse.json({ error: 'Greška pri obradi zahteva.' }, { status: 500 });
  }
}
