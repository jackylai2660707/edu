import { NextRequest, NextResponse } from 'next/server';
import getDb from '@/lib/db';
import fs from 'fs';
import path from 'path';

// GET /api/courses - list all courses
export async function GET() {
  const coursesDir = path.join(process.cwd(), 'courses');
  const files = fs.readdirSync(coursesDir).filter(f => f.endsWith('.json'));
  const courses = files.map(f => {
    const data = JSON.parse(fs.readFileSync(path.join(coursesDir, f), 'utf8'));
    return { id: data.id, title_zh: data.title_zh, title_en: data.title_en, description_zh: data.description_zh, description_en: data.description_en, total_lessons: data.lessons?.length || 0 };
  });
  return NextResponse.json({ success: true, data: courses });
}
