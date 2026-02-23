'use client';
import { useEffect, useState, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { PointsRewardAnimation } from '@/components/badges';
import { IconAI, IconSend, IconCheck } from '@/components/icons';

function renderMarkdown(text: string): string {
  return text
    .replace(/^### (.+)$/gm, '<h3>$1</h3>')
    .replace(/^## (.+)$/gm, '<h2>$1</h2>')
    .replace(/^# (.+)$/gm, '<h1>$1</h1>')
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/^```[\w]*\n([\s\S]*?)```$/gm, '<pre class="code-block">$1</pre>')
    .replace(/^\| (.+) \|$/gm, (line) => {
      const cells = line.slice(2, -2).split(' | ');
      return '<tr>' + cells.map(c => `<td>${c}</td>`).join('') + '</tr>';
    })
    .replace(/^- (.+)$/gm, '<li>$1</li>')
    .replace(/(<li>.*<\/li>)/gs, '<ul>$1</ul>')
    .replace(/\n\n/g, '</p><p>')
    .replace(/^([^<\n].+)$/gm, (line) => {
      if (!line.startsWith('<')) return `<p>${line}</p>`;
      return line;
    });
}

export default function CourseDetailPage() {
  const params = useParams();
  const router = useRouter();
  const courseId = params.id as string;

  const [user, setUser] = useState<any>(null);
  const [course, setCourse] = useState<any>(null);
  const [currentLesson, setCurrentLesson] = useState(0);
  const [locale, setLocale] = useState('zh');
  const [loading, setLoading] = useState(true);

  // Quiz state
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [quizResult, setQuizResult] = useState<{ correct: boolean; points: number } | null>(null);
  const [showAnimation, setShowAnimation] = useState(false);
  const [totalPoints, setTotalPoints] = useState(0);
  const [answeredQuizzes, setAnsweredQuizzes] = useState<Set<string>>(new Set());

  // AI tutor state
  const [chatMessages, setChatMessages] = useState<{ role: string; content: string }[]>([
    { role: 'ai', content: '你好！我是 AI 智能助教 🤖 有任何問題都可以問我！\nHi! I\'m your AI Smart Tutor. Ask me anything!' }
  ]);
  const [chatInput, setChatInput] = useState('');
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const stored = localStorage.getItem('user');
    if (stored) setUser(JSON.parse(stored));
    const loc = document.cookie.match(/locale=([^;]+)/)?.[1] || 'zh';
    setLocale(loc);
  }, []);

  useEffect(() => {
    if (!courseId) return;
    const userId = user?.id ? `?user_id=${user.id}` : '';
    fetch(`/api/courses/${courseId}${userId}`)
      .then(r => r.json())
      .then(d => {
        if (d.success) setCourse(d.data);
        setLoading(false);
      });
  }, [courseId, user]);

  useEffect(() => {
    if (!user) return;
    fetch(`/api/leaderboard?class_id=${user.class_id || 1}`)
      .then(r => r.json())
      .then(d => {
        if (d.success) {
          const me = (d.data || []).find((s: any) => s.id === user.id);
          if (me) setTotalPoints(me.points);
        }
      });
  }, [user]);

  const lesson = course?.lessons?.[currentLesson];
  const quiz = lesson?.quiz;

  const handleSubmit = async () => {
    if (selectedOption === null || !quiz || !user) return;
    if (answeredQuizzes.has(quiz.id)) return;

    const correct = selectedOption === quiz.correct;
    const points = correct ? quiz.points : 0;

    setSubmitted(true);
    setQuizResult({ correct, points });

    if (correct) {
      const res = await fetch('/api/quiz', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_id: user.id,
          quiz_id: quiz.id,
          score: points,
          max_score: quiz.points,
          correct: true,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setTotalPoints(data.data.points);
        setShowAnimation(true);
        setAnsweredQuizzes(prev => new Set([...prev, quiz.id]));
      }
    }
  };

  const handleSendChat = () => {
    if (!chatInput.trim()) return;
    const userMsg = chatInput.trim();
    setChatMessages(msgs => [...msgs, { role: 'user', content: userMsg }]);
    setChatInput('');

    // Simulated AI response
    setTimeout(() => {
      const responses: Record<string, string> = {
        'print': 'print() 函數是 Python 中最基本的輸出函數，它會將括號內的內容顯示在終端機上。',
        'variable': '變數是儲存資料的容器。在 Python 中，你只需要 x = 5 就可以建立一個變數！',
        'function': '函數使用 def 關鍵字定義，可以讓你重複使用同一段程式碼。',
        'python': 'Python 是非常適合初學者的語言！它的語法簡潔，用途廣泛，包括 AI、網頁開發等。',
      };
      const matched = Object.keys(responses).find(k => userMsg.toLowerCase().includes(k));
      const reply = matched ? responses[matched] : `很好的問題！關於「${userMsg}」，這是 IT 學習中很重要的概念。建議你先完成本章節的內容，再嘗試動手練習。加油！💪`;
      setChatMessages(msgs => [...msgs, { role: 'ai', content: reply }]);
      setTimeout(() => chatEndRef.current?.scrollIntoView({ behavior: 'smooth' }), 100);
    }, 800);
  };

  const resetQuiz = () => {
    setSelectedOption(null);
    setSubmitted(false);
    setQuizResult(null);
  };

  const goNext = () => {
    if (currentLesson < (course?.lessons?.length || 0) - 1) {
      setCurrentLesson(l => l + 1);
      resetQuiz();
    }
  };

  const goPrev = () => {
    if (currentLesson > 0) {
      setCurrentLesson(l => l - 1);
      resetQuiz();
    }
  };

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center tech-grid">
      <div className="text-center">
        <div className="tech-spinner mx-auto mb-4" />
        <p className="text-gray-400">載入課程中...</p>
      </div>
    </div>
  );

  if (!course) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center text-gray-400">
        <p className="text-xl mb-4">找不到課程</p>
        <button onClick={() => router.push('/courses')} className="btn-primary">返回課程列表</button>
      </div>
    </div>
  );

  const isZh = locale === 'zh';
  const title = isZh ? course.title_zh : course.title_en;
  const lessonTitle = isZh ? lesson?.title_zh : lesson?.title_en;
  const lessonContent = isZh ? lesson?.content_zh : lesson?.content_en;

  return (
    <div className="min-h-screen tech-grid">
      {showAnimation && (
        <PointsRewardAnimation
          points={quizResult?.points || 0}
          onComplete={() => setShowAnimation(false)}
        />
      )}

      <div className="max-w-7xl mx-auto px-4 py-6">
        {/* Course header */}
        <div className="mb-6">
          <button onClick={() => router.push('/courses')} className="text-gray-400 hover:text-[#00D4FF] text-sm mb-3 flex items-center gap-1 transition-colors">
            ← {isZh ? '返回課程列表' : 'Back to Courses'}
          </button>
          <h1 className="text-2xl font-bold text-white">{title}</h1>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Lesson list sidebar */}
          <div className="lg:col-span-1">
            <div className="glass-card p-4 sticky top-20">
              <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-3">
                {isZh ? '章節列表' : 'Lessons'}
              </h3>
              <div className="space-y-1">
                {course.lessons?.map((l: any, i: number) => (
                  <button
                    key={l.id}
                    onClick={() => { setCurrentLesson(i); resetQuiz(); }}
                    className={`w-full text-left p-3 rounded-lg text-sm transition-all ${
                      i === currentLesson
                        ? 'bg-[rgba(0,212,255,0.15)] text-[#00D4FF] border border-[rgba(0,212,255,0.3)]'
                        : 'text-gray-400 hover:bg-white/5 hover:text-gray-200'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      {l.completed ? (
                        <IconCheck className="w-4 h-4 flex-shrink-0" />
                      ) : (
                        <div className={`w-4 h-4 rounded-full border flex-shrink-0 ${i === currentLesson ? 'border-[#00D4FF]' : 'border-gray-600'}`} />
                      )}
                      <span className="truncate">{isZh ? l.title_zh : l.title_en}</span>
                    </div>
                  </button>
                ))}
              </div>

              {/* Points display */}
              {user && (
                <div className="mt-4 pt-4 border-t border-[rgba(255,255,255,0.08)]">
                  <div className="text-center">
                    <div className="text-xs text-gray-500 mb-1">我的積分</div>
                    <div className="text-2xl font-bold font-mono text-[#FFD700]">{totalPoints || user.points || 0}</div>
                    <div className="text-xs text-gray-500">points</div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Main content */}
          <div className="lg:col-span-2 space-y-4">
            {/* Lesson content */}
            <div className="glass-card p-6">
              <h2 className="text-lg font-bold text-white mb-4 pb-3 border-b border-[rgba(255,255,255,0.08)]">
                {lessonTitle}
              </h2>
              <div
                className="lesson-content"
                dangerouslySetInnerHTML={{ __html: renderMarkdown(lessonContent || '') }}
              />
            </div>

            {/* Quiz */}
            {quiz && (
              <div className="glass-card p-6">
                <h3 className="text-base font-semibold text-white mb-4 flex items-center gap-2">
                  <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
                    <circle cx="9" cy="9" r="8" stroke="#6C63FF" strokeWidth="1.5"/>
                    <text x="9" y="13" textAnchor="middle" fontSize="9" fill="#6C63FF" fontWeight="bold">?</text>
                  </svg>
                  {isZh ? '章節測驗' : 'Quiz'} — +{quiz.points} pts
                </h3>

                <p className="text-gray-200 mb-4 text-sm leading-relaxed">
                  {isZh ? quiz.question_zh : quiz.question_en}
                </p>

                <div className="space-y-2">
                  {(isZh ? quiz.options_zh : quiz.options_en).map((opt: string, i: number) => {
                    let cls = 'w-full text-left p-3 rounded-lg border text-sm transition-all ';
                    if (!submitted) {
                      cls += selectedOption === i
                        ? 'border-[#00D4FF] bg-[rgba(0,212,255,0.1)] text-white'
                        : 'border-[rgba(255,255,255,0.1)] text-gray-300 hover:border-[rgba(0,212,255,0.3)] hover:text-white';
                    } else if (i === quiz.correct) {
                      cls += 'border-[#00FF88] bg-[rgba(0,255,136,0.1)] text-[#00FF88]';
                    } else if (i === selectedOption && !quizResult?.correct) {
                      cls += 'border-red-500 bg-red-900/20 text-red-400';
                    } else {
                      cls += 'border-[rgba(255,255,255,0.06)] text-gray-500';
                    }
                    return (
                      <button
                        key={i}
                        className={cls}
                        onClick={() => !submitted && setSelectedOption(i)}
                        disabled={submitted}
                      >
                        <span className="font-mono text-xs mr-2 opacity-60">{String.fromCharCode(65 + i)}.</span>
                        {opt}
                      </button>
                    );
                  })}
                </div>

                {/* Result message */}
                {submitted && quizResult && (
                  <div className={`mt-4 p-3 rounded-lg text-sm ${quizResult.correct ? 'bg-[rgba(0,255,136,0.1)] border border-[rgba(0,255,136,0.3)] text-[#00FF88]' : 'bg-red-900/20 border border-red-500/30 text-red-400'}`}>
                    {quizResult.correct
                      ? `✅ ${isZh ? quiz.explanation_zh : quiz.explanation_en} (+${quizResult.points} pts!)`
                      : `❌ ${isZh ? '答錯了，再試一次！' : 'Wrong, try again!'}`}
                  </div>
                )}

                <div className="flex gap-2 mt-4">
                  {!submitted ? (
                    <button
                      onClick={handleSubmit}
                      disabled={selectedOption === null || answeredQuizzes.has(quiz.id)}
                      className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {answeredQuizzes.has(quiz.id) ? (isZh ? '已作答' : 'Answered') : (isZh ? '提交答案' : 'Submit Answer')}
                    </button>
                  ) : !quizResult?.correct ? (
                    <button onClick={resetQuiz} className="btn-primary">
                      {isZh ? '再試一次' : 'Try Again'}
                    </button>
                  ) : null}
                </div>
              </div>
            )}

            {/* Navigation */}
            <div className="flex justify-between">
              <button
                onClick={goPrev}
                disabled={currentLesson === 0}
                className="btn-primary disabled:opacity-30 disabled:cursor-not-allowed"
              >
                ← {isZh ? '上一章節' : 'Previous'}
              </button>
              <button
                onClick={goNext}
                disabled={currentLesson >= (course.lessons?.length || 0) - 1}
                className="btn-primary disabled:opacity-30 disabled:cursor-not-allowed"
              >
                {isZh ? '下一章節' : 'Next'} →
              </button>
            </div>
          </div>

          {/* AI Tutor Sidebar */}
          <div className="lg:col-span-1">
            <div className="glass-card flex flex-col sticky top-20" style={{ height: 'calc(100vh - 120px)', maxHeight: '600px' }}>
              {/* Header */}
              <div className="p-4 border-b border-[rgba(0,212,255,0.1)] flex items-center gap-2">
                <IconAI className="w-5 h-5" />
                <div>
                  <div className="text-sm font-semibold text-white">{isZh ? 'AI 智能助教' : 'AI Smart Tutor'}</div>
                  <div className="flex items-center gap-1">
                    <div className="w-1.5 h-1.5 rounded-full bg-[#00FF88] animate-pulse" />
                    <span className="text-xs text-[#00FF88]">Online</span>
                  </div>
                </div>
              </div>

              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-3 space-y-3">
                {chatMessages.map((msg, i) => (
                  <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[85%] rounded-xl px-3 py-2 text-xs leading-relaxed ${
                      msg.role === 'user'
                        ? 'bg-[rgba(0,212,255,0.15)] border border-[rgba(0,212,255,0.25)] text-white rounded-tr-sm'
                        : 'bg-[rgba(108,99,255,0.15)] border border-[rgba(108,99,255,0.2)] text-gray-200 rounded-tl-sm'
                    }`}>
                      {msg.role === 'ai' && (
                        <div className="flex items-center gap-1 mb-1 text-[#6C63FF]">
                          <IconAI className="w-3 h-3" />
                          <span className="text-[10px] font-mono">AI Tutor</span>
                        </div>
                      )}
                      <p className="whitespace-pre-line">{msg.content}</p>
                    </div>
                  </div>
                ))}
                <div ref={chatEndRef} />
              </div>

              {/* Input */}
              <div className="p-3 border-t border-[rgba(0,212,255,0.1)]">
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={chatInput}
                    onChange={e => setChatInput(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && handleSendChat()}
                    placeholder={isZh ? '問我任何問題...' : 'Ask me anything...'}
                    className="input-tech text-xs py-2"
                  />
                  <button
                    onClick={handleSendChat}
                    disabled={!chatInput.trim()}
                    className="flex-shrink-0 w-9 h-9 rounded-lg bg-gradient-to-r from-[#00D4FF] to-[#6C63FF] flex items-center justify-center disabled:opacity-40"
                  >
                    <IconSend className="w-4 h-4 text-white" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
