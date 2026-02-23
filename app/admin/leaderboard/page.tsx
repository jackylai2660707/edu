'use client';
import useSWR from 'swr';
import { IconTrophy } from '@/components/icons';

const fetcher = (url: string) => fetch(url).then(r => r.json()).then(d => d.data);

export default function AdminLeaderboardPage() {
  const { data: leaderboard } = useSWR('/api/leaderboard?class_id=all', fetcher);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white mb-1 flex items-center gap-2">
          <IconTrophy className="w-6 h-6" />
          積分排行榜
        </h1>
        <p className="text-gray-400 text-sm">全班學生積分排名</p>
      </div>

      <div className="glass-card p-5">
        <div className="overflow-x-auto">
          <table className="tech-table">
            <thead>
              <tr>
                <th>排名</th>
                <th>學生</th>
                <th>帳號</th>
                <th>班級</th>
                <th>積分</th>
                <th>完成章節</th>
                <th>徽章數</th>
              </tr>
            </thead>
            <tbody>
              {(leaderboard || []).map((s: any, i: number) => {
                const badges = JSON.parse(s.badges || '[]');
                return (
                  <tr key={s.id}>
                    <td className={`text-xl font-bold font-mono ${i === 0 ? 'rank-1' : i === 1 ? 'rank-2' : i === 2 ? 'rank-3' : 'text-gray-400'}`}>
                      {i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : `#${i + 1}`}
                    </td>
                    <td className="text-white font-medium">{s.display_name}</td>
                    <td className="font-mono text-[#00D4FF] text-xs">{s.username}</td>
                    <td className="text-gray-400">{s.class_name || `Class ${s.class_id}`}</td>
                    <td><span className="points-badge">⭐ {s.points}</span></td>
                    <td className="text-gray-300">{s.completed_lessons || 0}</td>
                    <td className="text-gray-300">{badges.length}</td>
                  </tr>
                );
              })}
              {!leaderboard && (
                <tr><td colSpan={7} className="text-center py-8 text-gray-500">載入中...</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
