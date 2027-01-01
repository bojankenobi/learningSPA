// src/app/api/auth/register/route.js
import { NextResponse } from 'next/server';
import { getDb, ensureSchema, isDbConfigured } from '@/lib/db';
import { hashPassword, setSessionCookie } from '@/lib/auth';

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
    const fullName = String(body.fullName || '').trim();
    const className = String(body.className || '').trim().toUpperCase();
    const inviteCode = String(body.inviteCode || '').trim();

    if (!email || !email.includes('@') || password.length < 6 || fullName.length < 2) {
      return NextResponse.json(
        { error: 'Unesi ispravan email, ime i prezime i lozinku od najmanje 6 karaktera.' },
        { status: 400 }
      );
    }

    const expectedCode = process.env.TEACHER_INVITE_CODE || 'PROFESOR2026';
    let role = 'student';
    if (inviteCode) {
      if (inviteCode !== expectedCode) {
        return NextResponse.json(
          { error: 'Neispravan profesorski kod.' },
          { status: 403 }
        );
      }
      role = 'teacher';
    }

    const sql = getDb();
    const existing = await sql`SELECT id FROM users WHERE email = ${email}`;
    if (existing.length > 0) {
      return NextResponse.json(
        { error: 'Nalog sa ovom email adresom već postoji.' },
        { status: 409 }
      );
    }

    let approved = true;
    let isSuperAdmin = false;

    if (role === 'teacher') {
      // First teacher ever registered becomes Super-Admin (Ivanka) & auto-approved.
      // Every subsequent teacher waits for Super-Admin approval!
      const [{ count }] = await sql`SELECT COUNT(*)::int AS count FROM users WHERE role = 'teacher'`;
      if (count === 0) {
        isSuperAdmin = true;
        approved = true;
      } else {
        isSuperAdmin = false;
        approved = false;
      }
    }

    const passwordHash = hashPassword(password);
    const [created] = await sql`
      INSERT INTO users (email, password_hash, full_name, role, class_name, approved, is_super_admin)
      VALUES (${email}, ${passwordHash}, ${fullName}, ${role}, ${role === 'teacher' ? 'PROFESOR' : className}, ${approved}, ${isSuperAdmin})
      RETURNING id, email, full_name, role, class_name, approved, is_super_admin
    `;

    if (!created.approved) {
      return NextResponse.json(
        {
          pendingApproval: true,
          message:
            'Zahtev za profesorski nalog je uspešno poslat! Glavni administrator (Ivanka) treba da ga odobri pre prve prijave.',
        },
        { status: 201 }
      );
    }

    await setSessionCookie(created);
    return NextResponse.json({ user: created }, { status: 201 });
  } catch (err) {
    console.error('Register error:', err);
    return NextResponse.json({ error: 'Greška pri registraciji.' }, { status: 500 });
  }
}
