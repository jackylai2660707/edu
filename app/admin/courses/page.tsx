'use client';
import useSWR from 'swr';
import Link from 'next/link';
import { IconCourses } from '@/components/icons';

const fetcher = (url: string) => fetch(url).then(r => r.json()).then(d => d.data);

export default function AdminCoursesPage() {
  const { data: courses } = useSWR('/api/courses', fetcher);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white mb-1 flex items-center gap-2">
          <IconCourses className="w-6 h-6" />
          課程管理
        </h1>
        <p className="text-gray-400 text-sm">管理所有課程與內容</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {(courses || []).map((course: any) => (
          <Link key={course.id} href={`/courses/${course.id}`} className="glass-card p-5 block hover:border-[rgba(0,212,255,0.5)] transition-all">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-lg bg-[rgba(0,212,255,0.1)] flex items-center justify-center flex-shrink-0">
                <IconCourses className="w-5 h-5" />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="text-white font-semibold text-sm mb-1 truncate">{course.title_zh}</h3>
                <p className="text-gray-400 text-xs mb-2 line-clamp-2">{course.description_zh}</p>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-[#00D4FF] font-mono">{course.total_lessons} 章節</span>
                </div>
              </div>
            </div>
          </Link>
        ))}

        {/* Add course placeholder */}
        <div className="glass-card p-5 border-dashed border-[rgba(0,212,255,0.2)] flex items-center justify-center min-h-[120px] opacity-50 cursor-not-allowed">
          <div className="text-center">
            <div className="text-3xl mb-2">+</div>
            <div className="text-gray-500 text-sm">新增課程</div>
            <div className="text-gray-600 text-xs">Coming Soon</div>
          </div>
        </div>
      </div>
    </div>
  );
}
