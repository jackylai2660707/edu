import { NextRequest, NextResponse } from 'next/server';
import getDb from '@/lib/db';

// GET /api/leaderboard
export async function GET(request: NextRequest) {
  try {
    const db = getDb();
    const { searchParams } = new URL(request.url);
    const classId = searchParams.get('class_id') || '1';
    const rows = db.prepare(`
      SELECT u.id, u.display_name, u.username, u.class_id,
             COALESCE(g.points, 0) as points,
             COALESCE(g.badges, '[]') as badges,
             COUNT(DISTINCT p.id) as completed_lessons
      FROM users u
      LEFT JOIN gamification g ON u.id = g.user_id
      LEFT JOIN progress p ON u.id = p.user_id AND p.completed = 1
      WHERE u.role = 'student' AND (u.class_id = ? OR ? = 'all')
      GROUP BY u.id
      ORDER BY points DESC
      LIMIT 20
    `).all(classId, classId);
    return NextResponse.json({ success: true, data: rows });
  } catch (e: any) {
    return NextResponse.json({ success: false, error: e.message }, { status: 500 });
  }
}
