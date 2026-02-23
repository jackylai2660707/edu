import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import getDb from '@/lib/db';

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const filePath = path.join(process.cwd(), 'courses', `${id}.json`);
    if (!fs.existsSync(filePath)) {
      return NextResponse.json({ success: false, error: 'Course not found' }, { status: 404 });
    }
    const course = JSON.parse(fs.readFileSync(filePath, 'utf8'));

    // Get user progress if user_id provided
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('user_id');
    if (userId) {
      const db = getDb();
      const progress = db.prepare('SELECT lesson_id, completed FROM progress WHERE user_id = ? AND course_id = ?').all(userId, id);
      const progressMap = Object.fromEntries((progress as any[]).map(p => [p.lesson_id, p.completed]));
      course.lessons = course.lessons.map((l: any) => ({ ...l, completed: !!progressMap[l.id] }));
    }
    return NextResponse.json({ success: true, data: course });
  } catch (e: any) {
    return NextResponse.json({ success: false, error: e.message }, { status: 500 });
  }
}
