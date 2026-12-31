// src/app/api/auth/me/route.js
import { NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import { isDbConfigured } from '@/lib/db';

export async function GET() {
  const user = await getSessionUser();
  return NextResponse.json({
    user: user || null,
    dbConfigured: isDbConfigured(),
  });
}
