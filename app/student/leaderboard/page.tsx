'use client';
import { useEffect, useState } from 'react';
import useSWR from 'swr';
import { IconTrophy } from '@/components/icons';

const fetcher = (url: string) => fetch(url).then(r => r.json()).then(d => d.data);

export default function StudentLeaderboardPage() {
  const [user, setUser] = useState<any>(null);
  useEffect(() => {
    const stored = localStorage.getItem('user');
    if (stored) setUser(JSON.parse(stored));
  }, []);

  const { data: leaderboard } = useSWR(
    user ? `/api/leaderboard?class_id=${user.class_id || 1}` : null,
    fetcher
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white mb-1 flex items-center gap-2">
          <IconTrophy className="w-6 h-6" />
          班級排行榜
        </h1>
        <p className="text-gray-400 text-sm">Class Leaderboard — 與同學一起競爭</p>
      </div>

      <div className="glass-card p-5">
        {/* Top 3 podium */}
        {leaderboard && leaderboard.length >= 3 && (
          <div className="flex items-end justify-center gap-4 mb-8 pt-4">
            {[leaderboard[1], leaderboard[0], leaderboard[2]].map((s: any, idx: number) => {
              const actualRank = idx === 0 ? 2 : idx === 1 ? 1 : 3;
              const heights = [120, 150, 100];
              const colors = ['#C0C0C0', '#FFD700', '#CD7F32'];
              const medals = ['🥈', '🥇', '🥉'];
              const isMe = s?.id === user?.id;
              return s ? (
                <div key={s.id} className="flex flex-col items-center">
                  <div className={`text-2xl mb-2 ${isMe ? 'scale-110' : ''}`}>{medals[idx]}</div>
                  <div className="text-sm text-white font-medium mb-1 text-center max-w-[80px] truncate">{s.display_name}</div>
                  <div className="text-xs font-mono mb-2" style={{ color: colors[idx] }}>{s.points}pt</div>
                  <div className="w-20 rounded-t-lg flex items-end justify-center" style={{ height: heights[idx], background: `linear-gradient(180deg, ${colors[idx]}33, ${colors[idx]}11)`, border: `1px solid ${colors[idx]}44` }}>
                    <span className="text-2xl font-bold mb-2" style={{ color: colors[idx] }}>#{actualRank}</span>
                  </div>
                </div>
              ) : null;
            })}
          </div>
        )}

        {/* Full list */}
        <table className="tech-table">
          <thead>
            <tr>
              <th>排名</th>
              <th>學生</th>
              <th>積分</th>
              <th>徽章</th>
              <th>完成章節</th>
            </tr>
          </thead>
          <tbody>
            {(leaderboard || []).map((s: any, i: number) => {
              const badges = JSON.parse(s.badges || '[]');
              const isMe = s.id === user?.id;
              return (
                <tr key={s.id} className={isMe ? 'outline outline-1 outline-[rgba(0,212,255,0.3)]' : ''}>
                  <td className={`font-bold font-mono text-lg ${i === 0 ? 'rank-1' : i === 1 ? 'rank-2' : i === 2 ? 'rank-3' : 'text-gray-400'}`}>
                    {i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : `#${i + 1}`}
                  </td>
                  <td>
                    <span className={isMe ? 'text-[#00D4FF] font-semibold' : 'text-white'}>
                      {s.display_name}{isMe ? ' ← 你' : ''}
                    </span>
                  </td>
                  <td><span className="points-badge">⭐ {s.points}</span></td>
                  <td className="text-gray-300">{badges.length > 0 ? `${badges.length} 個` : '-'}</td>
                  <td className="text-gray-400">{s.completed_lessons || 0}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
