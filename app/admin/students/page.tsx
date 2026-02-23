'use client';
import { useState } from 'react';
import useSWR, { mutate } from 'swr';
import { IconStudents } from '@/components/icons';

const fetcher = (url: string) => fetch(url).then(r => r.json()).then(d => d.data);

export default function AdminStudentsPage() {
  const { data: students, isLoading } = useSWR('/api/users', fetcher);
  const { data: classes } = useSWR('/api/classes', fetcher);

  const [form, setForm] = useState({ prefix: 'student', count: 5, class_id: 1, default_password: 'student123' });
  const [creating, setCreating] = useState(false);
  const [msg, setMsg] = useState('');
  const [selected, setSelected] = useState<number[]>([]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true);
    setMsg('');
    const res = await fetch('/api/users', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    });
    const data = await res.json();
    if (data.success) {
      setMsg(`✅ 成功創建 ${data.data.created} 個學生帳號`);
      mutate('/api/users');
    } else {
      setMsg(`❌ 錯誤：${data.error}`);
    }
    setCreating(false);
  };

  const handleDelete = async (id: number) => {
    if (!confirm('確定刪除此學生帳號？')) return;
    await fetch(`/api/users/${id}`, { method: 'DELETE' });
    mutate('/api/users');
  };

  const handleBatchDelete = async () => {
    if (!selected.length) return;
    if (!confirm(`確定刪除 ${selected.length} 個學生帳號？`)) return;
    await Promise.all(selected.map(id => fetch(`/api/users/${id}`, { method: 'DELETE' })));
    setSelected([]);
    mutate('/api/users');
  };

  const toggleSelect = (id: number) => {
    setSelected(s => s.includes(id) ? s.filter(x => x !== id) : [...s, id]);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white mb-1 flex items-center gap-2">
          <IconStudents className="w-6 h-6"/>
          學生管理
        </h1>
        <p className="text-gray-400 text-sm">批量創建、管理學生帳號</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Batch Create Form */}
        <div className="glass-card p-5">
          <h2 className="text-base font-semibold text-white mb-4">批量創建學生帳號</h2>
          <form onSubmit={handleCreate} className="space-y-3">
            <div>
              <label className="block text-xs text-gray-400 mb-1">帳號前綴</label>
              <input className="input-tech" value={form.prefix}
                onChange={e => setForm(f => ({ ...f, prefix: e.target.value }))} placeholder="student"/>
            </div>
            <div>
              <label className="block text-xs text-gray-400 mb-1">創建數量</label>
              <input className="input-tech" type="number" min={1} max={50} value={form.count}
                onChange={e => setForm(f => ({ ...f, count: +e.target.value }))}/>
            </div>
            <div>
              <label className="block text-xs text-gray-400 mb-1">班級</label>
              <select className="input-tech" value={form.class_id}
                onChange={e => setForm(f => ({ ...f, class_id: +e.target.value }))}>
                {(classes || []).map((c: any) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs text-gray-400 mb-1">預設密碼</label>
              <input className="input-tech" value={form.default_password}
                onChange={e => setForm(f => ({ ...f, default_password: e.target.value }))}/>
            </div>
            <div className="pt-1 border border-[rgba(0,212,255,0.1)] rounded-lg p-3 bg-[rgba(0,212,255,0.03)]">
              <p className="text-xs text-gray-500 font-mono">將創建帳號：</p>
              {Array.from({ length: Math.min(form.count, 3) }).map((_, i) => (
                <p key={i} className="text-xs text-[#00D4FF] font-mono">{form.prefix}{String(i+1).padStart(2,'0')}</p>
              ))}
              {form.count > 3 && <p className="text-xs text-gray-500">...共 {form.count} 個</p>}
            </div>
            {msg && <div className="text-sm py-2 px-3 rounded-lg bg-black/30 text-[#00FF88]">{msg}</div>}
            <button type="submit" disabled={creating} className="btn-primary w-full">
              {creating ? '創建中...' : `批量創建 ${form.count} 個帳號`}
            </button>
          </form>
        </div>

        {/* Student list */}
        <div className="lg:col-span-2 glass-card p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-white">
              學生列表 ({students?.length || 0})
            </h2>
            {selected.length > 0 && (
              <button onClick={handleBatchDelete} className="btn-danger">
                刪除選取 ({selected.length})
              </button>
            )}
          </div>
          <div className="overflow-x-auto">
            <table className="tech-table">
              <thead>
                <tr>
                  <th><input type="checkbox" onChange={e => setSelected(e.target.checked ? (students||[]).map((s:any)=>s.id) : [])} className="accent-[#00D4FF]"/></th>
                  <th>帳號</th>
                  <th>名稱</th>
                  <th>班級</th>
                  <th>積分</th>
                  <th>操作</th>
                </tr>
              </thead>
              <tbody>
                {isLoading && (
                  <tr><td colSpan={6} className="text-center py-8"><div className="tech-spinner mx-auto"/></td></tr>
                )}
                {(students || []).map((s: any) => (
                  <tr key={s.id}>
                    <td>
                      <input type="checkbox" checked={selected.includes(s.id)} onChange={() => toggleSelect(s.id)} className="accent-[#00D4FF]"/>
                    </td>
                    <td className="font-mono text-[#00D4FF] text-xs">{s.username}</td>
                    <td className="text-white">{s.display_name}</td>
                    <td className="text-gray-400 text-sm">{s.class_name || '-'}</td>
                    <td><span className="points-badge">⭐ {s.points}</span></td>
                    <td>
                      <button onClick={() => handleDelete(s.id)} className="btn-danger py-1 px-2 text-xs">刪除</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
