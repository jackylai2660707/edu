'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { LangSwitcher } from '@/components/ui/LangSwitcher';
import { IconAdmin, IconHome } from '@/components/icons';

export default function LoginPage() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });
      const data = await res.json();
      if (data.success) {
        localStorage.setItem('user', JSON.stringify(data.data));
        if (data.data.role === 'admin') {
          router.push('/admin');
        } else {
          router.push('/student');
        }
      } else {
        setError('帳號或密碼錯誤 / Invalid credentials');
      }
    } catch {
      setError('連線錯誤，請稍後再試');
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen tech-grid flex items-center justify-center relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-500 rounded-full opacity-5 blur-3xl"/>
        <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-purple-500 rounded-full opacity-5 blur-3xl"/>
      </div>

      {/* Lang switcher */}
      <div className="absolute top-6 right-6">
        <LangSwitcher />
      </div>

      <div className="w-full max-w-md px-6 relative z-10">
        {/* Logo / Hero */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl border-glow-animate mb-4">
            <svg width="44" height="44" viewBox="0 0 44 44" fill="none">
              <defs>
                <linearGradient id="logoGrad" x1="0" y1="0" x2="44" y2="44" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#00D4FF"/>
                  <stop offset="100%" stopColor="#6C63FF"/>
                </linearGradient>
              </defs>
              <rect x="4" y="4" width="16" height="16" rx="3" fill="url(#logoGrad)" opacity="0.9"/>
              <rect x="24" y="4" width="16" height="16" rx="3" fill="url(#logoGrad)" opacity="0.6"/>
              <rect x="4" y="24" width="16" height="16" rx="3" fill="url(#logoGrad)" opacity="0.6"/>
              <rect x="24" y="24" width="16" height="16" rx="3" fill="url(#logoGrad)" opacity="0.9"/>
              <circle cx="22" cy="22" r="4" fill="white" opacity="0.9"/>
            </svg>
          </div>
          <h1 className="text-2xl font-bold text-white mb-1">智能 IT 學習系統</h1>
          <p className="text-sm text-gray-400 font-mono">Smart IT Learning Platform</p>
        </div>

        {/* Hero image */}
        <div className="mb-6 rounded-xl overflow-hidden" style={{ height: '120px' }}>
          <img
            src="/images/hero-login.jpg"
            alt="Smart IT Learning"
            className="w-full h-full object-cover"
          />
        </div>

        {/* Login card */}
        <div className="glass-card p-6">
          <h2 className="text-lg font-semibold text-white mb-5 flex items-center gap-2">
            <IconHome className="w-5 h-5"/>
            系統登入 / Sign In
          </h2>
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs text-gray-400 mb-1 font-mono uppercase tracking-wider">
                帳號 / Username
              </label>
              <input
                className="input-tech"
                type="text"
                value={username}
                onChange={e => setUsername(e.target.value)}
                placeholder="admin / alice.chen"
                required
              />
            </div>
            <div>
              <label className="block text-xs text-gray-400 mb-1 font-mono uppercase tracking-wider">
                密碼 / Password
              </label>
              <input
                className="input-tech"
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="••••••••"
                required
              />
            </div>
            {error && (
              <div className="text-red-400 text-sm bg-red-900/20 border border-red-500/30 rounded-lg p-3">
                {error}
              </div>
            )}
            <button type="submit" disabled={loading} className="btn-primary w-full py-3 text-base">
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"/>
                  登入中...
                </span>
              ) : '登入系統 / Sign In'}
            </button>
          </form>

          {/* Demo credentials */}
          <div className="mt-4 pt-4 border-t border-white/10">
            <p className="text-xs text-gray-500 mb-2 font-mono">Demo 帳號：</p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => { setUsername('admin'); setPassword('admin123'); }}
                className="text-xs text-left p-2 rounded-lg bg-blue-900/20 border border-blue-500/20 text-blue-300 hover:bg-blue-900/40 transition-colors"
              >
                <div className="flex items-center gap-1 mb-0.5"><IconAdmin className="w-3 h-3"/>管理員</div>
                <div className="font-mono">admin / admin123</div>
              </button>
              <button
                type="button"
                onClick={() => { setUsername('alice.chen'); setPassword('student123'); }}
                className="text-xs text-left p-2 rounded-lg bg-purple-900/20 border border-purple-500/20 text-purple-300 hover:bg-purple-900/40 transition-colors"
              >
                <div className="mb-0.5">👩 學生</div>
                <div className="font-mono">alice.chen / student123</div>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
