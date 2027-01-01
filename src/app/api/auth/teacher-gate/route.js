// src/app/api/auth/teacher-gate/route.js
import { NextResponse } from 'next/server';

export async function POST(req) {
  try {
    const { passphrase } = await req.json();
    const expected = process.env.TEACHER_INVITE_CODE || 'PROFESOR2026';
    const ok = String(passphrase || '').trim() === expected;
    return NextResponse.json({ unlocked: ok });
  } catch {
    return NextResponse.json({ unlocked: false });
  }
}
