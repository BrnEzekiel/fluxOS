import { NextResponse } from 'next/server';

export function POST() {
  return NextResponse.json({ error: 'Registration disabled' }, { status: 404 });
}
