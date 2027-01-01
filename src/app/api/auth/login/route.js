// src/app/api/auth/login/route.js
import { NextResponse } from 'next/server';
import { getDb, ensureSchema, isDbConfigured } from '@/lib/db';
import { verifyPassword, setSessionCookie } from '@/lib/auth';

export async function POST(req) {
  if (!isDbConfigured()) {
    return NextResponse.json(
      { error: 'NeonDB (DATABASE_URL) još nije povezan na serveru.' },
      { status: 503 }
    );
  }

  try {
    await ensureSchema();
    const body = await req.json();
    const email = String(body.email || '').trim().toLowerCase();
    const password = String(body.password || '');

    if (!email || !password) {
      return NextResponse.json({ error: 'Unesi email i lozinku.' }, { status: 400 });
    }

    const sql = getDb();
    const [user] = await sql`
      SELECT id, email, password_hash, full_name, role, class_name, approved, is_super_admin
      FROM users
      WHERE email = ${email}
    `;

    if (!user || !verifyPassword(password, user.password_hash)) {
      return NextResponse.json({ error: 'Pogrešan email ili lozinka.' }, { status: 401 });
    }

    if (user.approved === false) {
      return NextResponse.json(
        { error: 'Tvoj profesorski nalog još uvek čeka odobrenje glavnog administratora.' },
        { status: 403 }
      );
    }

    const safeUser = {
      id: user.id,
      email: user.email,
      full_name: user.full_name,
      role: user.role,
      class_name: user.class_name,
      is_super_admin: Boolean(user.is_super_admin),
    };

    await setSessionCookie(safeUser);
    return NextResponse.json({ user: safeUser });
  } catch (err) {
    console.error('Login error:', err);
    return NextResponse.json({ error: 'Greška pri prijavi.' }, { status: 500 });
  }
}
