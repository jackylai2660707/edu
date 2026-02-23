'use client';
import { useState, useEffect } from 'react';
import useSWR from 'swr';
import Link from 'next/link';
import { IconCourses } from '@/components/icons';

const fetcher = (url: string) => fetch(url).then(r => r.json()).then(d => d.data);

export default function CoursesPage() {
  const { data: courses, isLoading } = useSWR('/api/courses', fetcher);
  const [locale, setLocale] = useState('zh');

  useEffect(() => {
    const loc = document.cookie.match(/locale=([^;]+)/)?.[1] || 'zh';
    setLocale(loc);
  }, []);

  const isZh = locale === 'zh';

  return (
    <div className="min-h-screen tech-grid">
      <div className="max-w-5xl mx-auto px-6 py-10">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white mb-2 flex items-center gap-3">
            <IconCourses className="w-8 h-8" />
            課程列表
          </h1>
          <p className="text-gray-400">Course Catalog — 選擇你的學習路徑</p>
        </div>

        {/* Hero image */}
        <div className="mb-8 rounded-2xl overflow-hidden">
          <img
            src="/images/hero-courses.jpg"
            alt="Course Catalog"
            className="w-full h-[200px] object-cover"
          />
        </div>

        {isLoading && (
          <div className="flex justify-center py-20">
            <div className="tech-spinner" />
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {(courses || []).map((course: any) => (
            <Link key={course.id} href={`/courses/${course.id}`}>
              <div className="glass-card p-6 h-full cursor-pointer group">
                <div className="flex items-start gap-4">
                  <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-[rgba(0,212,255,0.2)] to-[rgba(108,99,255,0.2)] flex items-center justify-center flex-shrink-0 border border-[rgba(0,212,255,0.2)] group-hover:border-[rgba(0,212,255,0.5)] transition-all">
                    <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
                      <path d="M4 6h20M4 11h14M4 16h10" stroke="#00D4FF" strokeWidth="2" strokeLinecap="round"/>
                      <circle cx="22" cy="18" r="4" fill="rgba(0,212,255,0.2)" stroke="#00D4FF" strokeWidth="1.5"/>
                      <path d="M20.5 18h3M22 16.5v3" stroke="#00D4FF" strokeWidth="1.5" strokeLinecap="round"/>
                    </svg>
                  </div>
                  <div className="flex-1 min-w-0">
                    <h2 className="text-lg font-semibold text-white mb-1 group-hover:text-[#00D4FF] transition-colors">
                      {isZh ? course.title_zh : course.title_en}
                    </h2>
                    <p className="text-xs text-gray-500 mb-2 font-mono">{isZh ? course.title_en : course.title_zh}</p>
                    <p className="text-gray-400 text-sm line-clamp-2 mb-3">{isZh ? course.description_zh : course.description_en}</p>
                    <div className="flex items-center gap-3">
                      <span className="text-xs text-[#00D4FF] font-mono bg-[rgba(0,212,255,0.1)] px-2 py-0.5 rounded">
                        {course.total_lessons} 章節
                      </span>
                      <span className="text-xs text-[#FFD700] font-mono">→ 開始學習</span>
                    </div>
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
