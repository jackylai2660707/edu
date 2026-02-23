'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { IconDashboard, IconStudents, IconCourses, IconTrophy, IconLogout, IconAdmin } from '@/components/icons';
import { LangSwitcher } from '@/components/ui/LangSwitcher';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    const stored = localStorage.getItem('user');
    if (!stored) { router.push('/'); return; }
    const u = JSON.parse(stored);
    if (u.role !== 'admin') { router.push('/student'); return; }
    setUser(u);
  }, [router]);

  const handleLogout = async () => {
    await fetch('/api/auth', { method: 'DELETE' });
    localStorage.removeItem('user');
    router.push('/');
  };

  const navItems = [
    { href: '/admin', label: '數據儀表板', labelEn: 'Dashboard', icon: <IconDashboard/> },
    { href: '/admin/students', label: '學生管理', labelEn: 'Students', icon: <IconStudents/> },
    { href: '/admin/courses', label: '課程管理', labelEn: 'Courses', icon: <IconCourses/> },
    { href: '/admin/leaderboard', label: '積分排行榜', labelEn: 'Leaderboard', icon: <IconTrophy/> },
  ];

  return (
    <div className="flex min-h-screen">
      {/* Sidebar */}
      <aside className="w-64 flex-shrink-0 bg-[#080d1a] border-r border-[rgba(0,212,255,0.1)] flex flex-col">
        {/* Logo */}
        <div className="p-5 border-b border-[rgba(0,212,255,0.1)]">
          <div className="flex items-center gap-2">
            <IconAdmin className="w-6 h-6"/>
            <div>
              <div className="text-white font-bold text-sm">IT Learning</div>
              <div className="text-[#00D4FF] text-xs font-mono">Admin Panel</div>
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 p-3 space-y-1">
          {navItems.map(item => (
            <Link
              key={item.href}
              href={item.href}
              className={`nav-item ${pathname === item.href ? 'active' : ''}`}
            >
              {item.icon}
              <span>{item.label}</span>
            </Link>
          ))}
        </nav>

        {/* User info + logout */}
        <div className="p-3 border-t border-[rgba(0,212,255,0.1)]">
          {user && (
            <div className="px-3 py-2 mb-2 rounded-lg bg-[rgba(0,212,255,0.05)]">
              <div className="text-xs text-gray-400">登入為</div>
              <div className="text-sm text-white font-medium">{user.display_name}</div>
              <div className="text-xs text-[#00D4FF] font-mono">Administrator</div>
            </div>
          )}
          <button onClick={handleLogout} className="nav-item w-full text-red-400 hover:bg-red-900/20 hover:text-red-300 hover:border-red-400">
            <IconLogout/>
            <span>登出</span>
          </button>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 flex flex-col min-h-screen overflow-auto">
        {/* Top bar */}
        <header className="h-14 border-b border-[rgba(0,212,255,0.1)] bg-[#080d1a]/80 backdrop-blur flex items-center justify-between px-6 sticky top-0 z-20">
          <div className="text-sm text-gray-400 font-mono">
            {navItems.find(n => n.href === pathname)?.label || 'Admin Dashboard'}
          </div>
          <LangSwitcher />
        </header>
        <div className="flex-1 p-6 tech-grid">
          {children}
        </div>
      </main>
    </div>
  );
}
