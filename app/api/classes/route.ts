import { NextRequest, NextResponse } from 'next/server';
import getDb from '@/lib/db';

// GET /api/classes
export async function GET() {
  try {
    const db = getDb();
    const classes = db.prepare('SELECT * FROM classes ORDER BY name').all();
    return NextResponse.json({ success: true, data: classes });
  } catch (e: any) {
    return NextResponse.json({ success: false, error: e.message }, { status: 500 });
  }
}
