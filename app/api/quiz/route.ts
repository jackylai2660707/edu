import { NextRequest, NextResponse } from 'next/server';
import getDb from '@/lib/db';

// POST /api/quiz - submit quiz answer and award points
export async function POST(request: NextRequest) {
  try {
    const db = getDb();
    const { user_id, quiz_id, score, max_score, correct } = await request.json();

    // Record score (INSERT OR IGNORE prevents duplicate submissions)
    db.prepare('INSERT OR IGNORE INTO scores (user_id, quiz_id, score, max_score) VALUES (?, ?, ?, ?)').run(user_id, quiz_id, score, max_score);

    if (correct) {
      // Award points
      const existing = db.prepare('SELECT id, points, badges FROM gamification WHERE user_id = ?').get(user_id) as any;
      if (existing) {
        const newPoints = existing.points + score;
        // Check badges
        let badges = JSON.parse(existing.badges || '[]');
        if (!badges.includes('firstLesson') && newPoints >= 50) badges.push('firstLesson');
        if (!badges.includes('perfectScore') && score === max_score) badges.push('perfectScore');
        if (!badges.includes('topStudent') && newPoints >= 500) badges.push('topStudent');
        db.prepare('UPDATE gamification SET points = ?, badges = ?, updated_at = CURRENT_TIMESTAMP WHERE user_id = ?')
          .run(newPoints, JSON.stringify(badges), user_id);
      } else {
        db.prepare("INSERT INTO gamification (user_id, points, badges, decorations) VALUES (?, ?, '[]', '[]')").run(user_id, score);
      }
    }

    const updated = db.prepare('SELECT points, badges FROM gamification WHERE user_id = ?').get(user_id) as any;
    return NextResponse.json({ success: true, data: { points: updated?.points || 0, badges: updated?.badges || '[]' } });
  } catch (e: any) {
    return NextResponse.json({ success: false, error: e.message }, { status: 500 });
  }
}
