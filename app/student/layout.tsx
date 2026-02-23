'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { IconHome, IconCourses, IconTrophy, IconLogout } from '@/components/icons';
import { LangSwitcher } from '@/components/ui/LangSwitcher';

export default function StudentLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    const stored = localStorage.getItem('user');
    if (!stored) { router.push('/'); return; }
    const u = JSON.parse(stored);
    if (u.role === 'admin') { router.push('/admin'); return; }
    setUser(u);
  }, [router]);

  const handleLogout = async () => {
    await fetch('/api/auth', { method: 'DELETE' });
    localStorage.removeItem('user');
    router.push('/');
  };

  const navItems = [
    { href: '/student', label: '學習主頁', icon: <IconHome /> },
    { href: '/courses', label: '課程列表', icon: <IconCourses /> },
    { href: '/student/leaderboard', label: '班級排行', icon: <IconTrophy /> },
  ];

  return (
    <div className="flex min-h-screen">
      {/* Sidebar */}
      <aside className="w-64 flex-shrink-0 bg-[#080d1a] border-r border-[rgba(0,212,255,0.1)] flex flex-col">
        <div className="p-5 border-b border-[rgba(0,212,255,0.1)]">
          <div className="flex items-center gap-2">
            <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
              <defs>
                <linearGradient id="slogoG" x1="0" y1="0" x2="28" y2="28" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#00D4FF"/>
                  <stop offset="100%" stopColor="#6C63FF"/>
                </linearGradient>
              </defs>
              <rect x="2" y="2" width="10" height="10" rx="2" fill="url(#slogoG)" opacity="0.9"/>
              <rect x="16" y="2" width="10" height="10" rx="2" fill="url(#slogoG)" opacity="0.6"/>
              <rect x="2" y="16" width="10" height="10" rx="2" fill="url(#slogoG)" opacity="0.6"/>
              <rect x="16" y="16" width="10" height="10" rx="2" fill="url(#slogoG)" opacity="0.9"/>
            </svg>
            <div>
              <div className="text-white font-bold text-sm">IT Learning</div>
              <div className="text-[#6C63FF] text-xs font-mono">Student Portal</div>
            </div>
          </div>
        </div>

        <nav className="flex-1 p-3 space-y-1">
          {navItems.map(item => (
            <Link
              key={item.href}
              href={item.href}
              className={`nav-item ${pathname === item.href || (item.href !== '/student' && pathname.startsWith(item.href)) ? 'active' : ''}`}
            >
              {item.icon}
              <span>{item.label}</span>
            </Link>
          ))}
        </nav>

        <div className="p-3 border-t border-[rgba(0,212,255,0.1)]">
          {user && (
            <div className="px-3 py-2 mb-2 rounded-lg bg-[rgba(108,99,255,0.08)]">
              <div className="text-xs text-gray-400">學生</div>
              <div className="text-sm text-white font-medium">{user.display_name}</div>
              <div className="text-xs text-[#6C63FF] font-mono">@{user.username}</div>
            </div>
          )}
          <button onClick={handleLogout} className="nav-item w-full text-red-400 hover:bg-red-900/20 hover:text-red-300 hover:border-red-400">
            <IconLogout />
            <span>登出</span>
          </button>
        </div>
      </aside>

      {/* Main */}
      <main className="flex-1 flex flex-col min-h-screen overflow-auto">
        <header className="h-14 border-b border-[rgba(0,212,255,0.1)] bg-[#080d1a]/80 backdrop-blur flex items-center justify-between px-6 sticky top-0 z-20">
          <div className="text-sm text-gray-400 font-mono">Smart IT Learning</div>
          <LangSwitcher />
        </header>
        <div className="flex-1 p-6 tech-grid">
          {children}
        </div>
      </main>
    </div>
  );
}
