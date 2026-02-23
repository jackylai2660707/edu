import { NextRequest, NextResponse } from 'next/server';
import getDb from '@/lib/db';

export async function POST(req: NextRequest) {
  try {
    const { user_id, course_id, lesson_id } = await req.json();
    if (!user_id || !course_id || !lesson_id) {
      return NextResponse.json({ success: false, error: 'Missing fields' }, { status: 400 });
    }
    const db = getDb();
    db.prepare(`
      INSERT INTO progress (user_id, course_id, lesson_id, completed, completed_at)
      VALUES (?, ?, ?, 1, CURRENT_TIMESTAMP)
      ON CONFLICT(user_id, course_id, lesson_id) DO UPDATE SET
        completed = 1,
        completed_at = CURRENT_TIMESTAMP
    `).run(user_id, course_id, lesson_id);
    return NextResponse.json({ success: true });
  } catch (e: any) {
    return NextResponse.json({ success: false, error: e.message }, { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const user_id = searchParams.get('user_id');
    const course_id = searchParams.get('course_id');
    if (!user_id) return NextResponse.json({ success: false, error: 'Missing user_id' }, { status: 400 });
    const db = getDb();
    const rows = db.prepare(
      course_id
        ? 'SELECT * FROM progress WHERE user_id = ? AND course_id = ?'
        : 'SELECT * FROM progress WHERE user_id = ?'
    ).all(...(course_id ? [user_id, course_id] : [user_id]));
    return NextResponse.json({ success: true, data: rows });
  } catch (e: any) {
    return NextResponse.json({ success: false, error: e.message }, { status: 500 });
  }
}
