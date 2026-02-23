'use client';
import { useEffect, useState } from 'react';
import useSWR from 'swr';
import Link from 'next/link';
import { BadgeFirstLesson, BadgePerfectScore, BadgeTopStudent, BadgeLocked, DecorationShield, DecorationCrystal } from '@/components/badges';
import { IconCourses, IconStar, IconTrophy } from '@/components/icons';

const fetcher = (url: string) => fetch(url).then(r => r.json()).then(d => d.data);

const BADGE_DEFS = [
  { id: 'firstLesson', label: '初學者', labelEn: 'Beginner', component: BadgeFirstLesson },
  { id: 'perfectScore', label: '滿分達人', labelEn: 'Perfect Score', component: BadgePerfectScore },
  { id: 'topStudent', label: '優秀學生', labelEn: 'Top Student', component: BadgeTopStudent },
];

export default function StudentDashboardPage() {
  const [user, setUser] = useState<any>(null);
  const [gami, setGami] = useState<any>(null);

  useEffect(() => {
    const stored = localStorage.getItem('user');
    if (stored) setUser(JSON.parse(stored));
  }, []);

  const { data: leaderboard } = useSWR(
    user ? `/api/leaderboard?class_id=${user.class_id || 1}` : null,
    fetcher
  );

  const { data: courses } = useSWR('/api/courses', fetcher);

  useEffect(() => {
    if (!user) return;
    fetch(`/api/users?user_id=${user.id}`)
      .then(r => r.json())
      .then(d => {
        const me = (d.data || []).find((u: any) => u.id === user.id);
        if (me) setGami({ points: me.points, badges: JSON.parse(me.badges || '[]'), decorations: JSON.parse(me.decorations || '[]') });
      });
  }, [user]);

  const myRank = leaderboard?.findIndex((s: any) => s.id === user?.id) ?? -1;
  const myPoints = gami?.points || 0;
  const myBadges: string[] = gami?.badges || [];

  return (
    <div className="space-y-6">
      {/* Hero greeting */}
      <div className="glass-card p-6 border-glow-animate">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-white mb-1">
              歡迎回來，{user?.display_name || '同學'} 👋
            </h1>
            <p className="text-gray-400 text-sm">繼續你的 IT 學習之旅</p>
          </div>
          <div className="text-right">
            <div className="text-4xl font-bold font-mono text-[#FFD700]">{myPoints}</div>
            <div className="text-xs text-gray-400">積分 / Points</div>
          </div>
        </div>

        {/* Points progress bar */}
        <div className="mt-4">
          <div className="flex justify-between text-xs text-gray-400 mb-1">
            <span>距離下一等級</span>
            <span>{myPoints} / 500 pt</span>
          </div>
          <div className="progress-bar">
            <div className="progress-fill" style={{ width: `${Math.min((myPoints / 500) * 100, 100)}%` }} />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* My stats */}
        <div className="space-y-4">
          <div className="glass-card p-4">
            <div className="flex items-center gap-2 text-[#00D4FF] mb-3">
              <IconStar className="w-4 h-4" />
              <span className="text-sm font-semibold">個人數據</span>
            </div>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-gray-400">積分</span>
                <span className="text-[#FFD700] font-mono font-bold">{myPoints}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-400">班級排名</span>
                <span className={`font-bold ${myRank === 0 ? 'rank-1' : myRank === 1 ? 'rank-2' : myRank === 2 ? 'rank-3' : 'text-white'}`}>
                  #{myRank >= 0 ? myRank + 1 : '-'}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-400">徽章數</span>
                <span className="text-white">{myBadges.length}</span>
              </div>
            </div>
          </div>

          {/* Continue learning */}
          <div className="glass-card p-4">
            <div className="flex items-center gap-2 text-[#6C63FF] mb-3">
              <IconCourses className="w-4 h-4" />
              <span className="text-sm font-semibold">課程</span>
            </div>
            <div className="space-y-2">
              {(courses || []).map((c: any) => (
                <Link key={c.id} href={`/courses/${c.id}`}
                  className="block p-3 rounded-lg bg-[rgba(108,99,255,0.08)] hover:bg-[rgba(108,99,255,0.15)] transition-colors">
                  <div className="text-white text-xs font-medium mb-1 truncate">{c.title_zh}</div>
                  <div className="text-gray-400 text-xs">{c.total_lessons} 章節</div>
                </Link>
              ))}
            </div>
          </div>
        </div>

        {/* Virtual showcase */}
        <div className="glass-card p-5">
          <h2 className="text-base font-semibold text-white mb-4">🏆 虛擬展覽櫃</h2>
          <div className="grid grid-cols-3 gap-4 mb-6">
            {BADGE_DEFS.map(badge => {
              const unlocked = myBadges.includes(badge.id);
              return (
                <div key={badge.id} className="text-center">
                  <div className={`transition-all duration-300 ${unlocked ? 'opacity-100 scale-100' : 'opacity-40 scale-90'}`}>
                    {unlocked
                      ? <badge.component size={72} animate />
                      : <BadgeLocked size={72} />}
                  </div>
                  <div className="text-xs text-gray-400 mt-1">{badge.label}</div>
                  {unlocked && <div className="text-xs text-[#00FF88]">✓ 已解鎖</div>}
                </div>
              );
            })}
          </div>

          {/* Decorations */}
          <div className="border-t border-[rgba(255,255,255,0.08)] pt-4">
            <h3 className="text-xs text-gray-400 mb-3 uppercase tracking-wider">裝飾品</h3>
            <div className="flex gap-4">
              {myPoints >= 100
                ? <div className="text-center"><DecorationShield size={50} /><div className="text-xs text-gray-400 mt-1">盾牌</div></div>
                : <div className="text-center opacity-30"><DecorationShield size={50} /><div className="text-xs text-gray-500 mt-1">100pt 解鎖</div></div>}
              {myPoints >= 300
                ? <div className="text-center"><DecorationCrystal size={50} /><div className="text-xs text-gray-400 mt-1">水晶</div></div>
                : <div className="text-center opacity-30"><DecorationCrystal size={50} /><div className="text-xs text-gray-500 mt-1">300pt 解鎖</div></div>}
            </div>
          </div>
        </div>

        {/* Leaderboard */}
        <div className="glass-card p-5">
          <h2 className="text-base font-semibold text-white mb-4 flex items-center gap-2">
            <IconTrophy className="w-4 h-4" />
            班級排行榜
          </h2>
          <div className="space-y-2">
            {(leaderboard || []).slice(0, 8).map((s: any, i: number) => {
              const isMe = s.id === user?.id;
              return (
                <div key={s.id} className={`flex items-center gap-3 p-2 rounded-lg ${isMe ? 'bg-[rgba(0,212,255,0.1)] border border-[rgba(0,212,255,0.2)]' : 'hover:bg-white/5'}`}>
                  <span className={`text-sm font-bold w-6 text-center ${i === 0 ? 'rank-1' : i === 1 ? 'rank-2' : i === 2 ? 'rank-3' : 'text-gray-500'}`}>
                    {i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : i + 1}
                  </span>
                  <span className={`flex-1 text-sm truncate ${isMe ? 'text-[#00D4FF] font-semibold' : 'text-gray-300'}`}>
                    {s.display_name}{isMe ? ' (你)' : ''}
                  </span>
                  <span className="text-xs font-mono text-[#FFD700]">{s.points}pt</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
