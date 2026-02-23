import { NextRequest, NextResponse } from 'next/server';
import getDb from '@/lib/db';
import { hashPassword } from '@/lib/auth';

// GET /api/users - list all students
export async function GET(request: NextRequest) {
  try {
    const db = getDb();
    const { searchParams } = new URL(request.url);
    const classId = searchParams.get('class_id');
    let query = `
      SELECT u.id, u.username, u.display_name, u.role, u.class_id, u.created_at,
             c.name as class_name,
             COALESCE(g.points, 0) as points,
             COALESCE(g.badges, '[]') as badges,
             COALESCE(g.decorations, '[]') as decorations
      FROM users u
      LEFT JOIN classes c ON u.class_id = c.id
      LEFT JOIN gamification g ON u.id = g.user_id
      WHERE u.role = 'student'
    `;
    const params: any[] = [];
    if (classId) { query += ' AND u.class_id = ?'; params.push(classId); }
    query += ' ORDER BY g.points DESC';
    const users = db.prepare(query).all(...params);
    return NextResponse.json({ success: true, data: users });
  } catch (e: any) {
    return NextResponse.json({ success: false, error: e.message }, { status: 500 });
  }
}

// POST /api/users - batch create students
export async function POST(request: NextRequest) {
  try {
    const db = getDb();
    const { prefix, count, class_id, default_password } = await request.json();
    const password = default_password || 'student123';
    const hash = hashPassword(password);
    const insertUser = db.prepare("INSERT OR IGNORE INTO users (username, password_hash, display_name, role, class_id) VALUES (?, ?, ?, 'student', ?)");
    const insertGami = db.prepare("INSERT OR IGNORE INTO gamification (user_id, points, badges, decorations) VALUES (?, 0, '[]', '[]')");
    let created = 0;
    const transaction = db.transaction(() => {
      for (let i = 1; i <= count; i++) {
        const username = `${prefix}${String(i).padStart(2, '0')}`;
        const result = insertUser.run(username, hash, username, class_id || 1);
        if (result.lastInsertRowid) {
          insertGami.run(result.lastInsertRowid);
          created++;
        }
      }
    });
    transaction();
    return NextResponse.json({ success: true, data: { created } });
  } catch (e: any) {
    return NextResponse.json({ success: false, error: e.message }, { status: 500 });
  }
}
