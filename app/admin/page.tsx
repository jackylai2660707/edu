'use client';
import { useEffect, useState } from 'react';
import useSWR from 'swr';
import { IconStudents, IconTrophy, IconCourses, IconStar } from '@/components/icons';

const fetcher = (url: string) => fetch(url).then(r => r.json()).then(d => d.data);

function StatCard({ icon, label, value, color }: any) {
  return (
    <div className="glass-card p-5">
      <div className="flex items-center justify-between mb-3">
        <span className="text-gray-400 text-sm">{label}</span>
        {icon}
      </div>
      <div className={`text-3xl font-bold font-mono ${color}`}>{value}</div>
    </div>
  );
}

export default function AdminDashboardPage() {
  const { data: students } = useSWR('/api/users', fetcher);
  const { data: leaderboard } = useSWR('/api/leaderboard?class_id=all', fetcher);
  const { data: classes } = useSWR('/api/classes', fetcher);

  const totalStudents = students?.length || 0;
  const totalClasses = classes?.length || 0;
  const topScore = leaderboard?.[0]?.points || 0;
  const avgPoints = students?.length
    ? Math.round(students.reduce((s: number, u: any) => s + (u.points || 0), 0) / students.length)
    : 0;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white mb-1">數據儀表板</h1>
        <p className="text-gray-400 text-sm">Analytics Dashboard — 即時學習統計</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={<IconStudents className="w-6 h-6"/>} label="學生總數" value={totalStudents} color="text-[#00D4FF]"/>
        <StatCard icon={<IconCourses className="w-6 h-6"/>} label="班級數量" value={totalClasses} color="text-[#6C63FF]"/>
        <StatCard icon={<IconStar className="w-6 h-6"/>} label="平均積分" value={avgPoints} color="text-[#00FF88]"/>
        <StatCard icon={<IconTrophy className="w-6 h-6"/>} label="最高積分" value={topScore} color="text-[#FFD700]"/>
      </div>

      {/* Leaderboard preview */}
      <div className="glass-card p-5">
        <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
          <IconTrophy className="w-5 h-5"/>
          全班積分排行榜 (Top 10)
        </h2>
        <div className="overflow-x-auto">
          <table className="tech-table">
            <thead>
              <tr>
                <th>#</th>
                <th>學生</th>
                <th>班級</th>
                <th>積分</th>
                <th>完成章節</th>
              </tr>
            </thead>
            <tbody>
              {(leaderboard || []).slice(0, 10).map((s: any, i: number) => (
                <tr key={s.id}>
                  <td className={`font-bold font-mono ${i === 0 ? 'rank-1' : i === 1 ? 'rank-2' : i === 2 ? 'rank-3' : 'text-gray-400'}`}>
                    {i < 3 ? ['🥇','🥈','🥉'][i] : `#${i+1}`}
                  </td>
                  <td className="text-white font-medium">{s.display_name}</td>
                  <td className="text-gray-400">{s.class_name || `Class ${s.class_id}`}</td>
                  <td><span className="points-badge">⭐ {s.points}</span></td>
                  <td className="text-gray-400">{s.completed_lessons || 0}</td>
                </tr>
              ))}
              {!leaderboard && (
                <tr><td colSpan={5} className="text-center text-gray-500 py-8">載入中...</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Progress overview */}
      <div className="glass-card p-5">
        <h2 className="text-lg font-semibold text-white mb-4">學生積分分佈</h2>
        <div className="space-y-3">
          {(students || []).slice(0, 8).map((s: any) => {
            const pct = Math.min((s.points / 500) * 100, 100);
            return (
              <div key={s.id} className="flex items-center gap-3">
                <div className="w-24 text-sm text-gray-300 truncate">{s.display_name}</div>
                <div className="flex-1 progress-bar">
                  <div className="progress-fill" style={{ width: `${pct}%` }}/>
                </div>
                <div className="w-16 text-right text-xs font-mono text-[#00D4FF]">{s.points} pt</div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
