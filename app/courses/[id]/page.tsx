'use client';
import { useEffect, useState, useRef, useCallback } from 'react';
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

// Simple code editor component
function CodeEditor({
  value,
  onChange,
}: {
  value: string;
  onChange: (v: string) => void;
}) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      const ta = e.currentTarget;
      const start = ta.selectionStart;
      const end = ta.selectionEnd;
      const newValue = value.substring(0, start) + '    ' + value.substring(end);
      onChange(newValue);
      setTimeout(() => {
        ta.selectionStart = ta.selectionEnd = start + 4;
      }, 0);
    }
  };

  return (
    <div style={{ position: 'relative', fontFamily: 'monospace' }}>
      <textarea
        ref={textareaRef}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={handleKeyDown}
        spellCheck={false}
        style={{
          width: '100%',
          minHeight: '200px',
          background: '#0d1117',
          color: '#e6edf3',
          border: '1px solid rgba(0,212,255,0.2)',
          borderRadius: '8px',
          padding: '1rem',
          fontFamily: "'Courier New', monospace",
          fontSize: '0.875rem',
          lineHeight: '1.6',
          resize: 'vertical',
          outline: 'none',
          tabSize: 4,
        }}
        placeholder="# Write your Python code here..."
      />
    </div>
  );
}

type TestResult = {
  passed: boolean;
  description_zh: string;
  description_en: string;
};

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
  const [animationPoints, setAnimationPoints] = useState(0);
  const [totalPoints, setTotalPoints] = useState(0);
  const [answeredQuizzes, setAnsweredQuizzes] = useState<Set<string>>(new Set());

  // Code editor state
  const [code, setCode] = useState('');
  const [codeOutput, setCodeOutput] = useState('');
  const [codeError, setCodeError] = useState('');
  const [isRunning, setIsRunning] = useState(false);
  const [testResults, setTestResults] = useState<TestResult[]>([]);
  const [challengePassed, setChallengePassed] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [hintIndex, setHintIndex] = useState(0);
  const [solvedChallenges, setSolvedChallenges] = useState<Set<string>>(new Set());

  // AI tutor state
  const [chatMessages, setChatMessages] = useState<{ role: string; content: string }[]>([
    { role: 'ai', content: '你好！我是 AI 智能助教 🤖 我會用蘇格拉底式教學法引導你，但不會直接給你答案。有問題就問我！\n\nHi! I\'m your AI tutor. I\'ll guide you using the Socratic method — ask me anything!' }
  ]);
  const [chatInput, setChatInput] = useState('');
  const [isAiLoading, setIsAiLoading] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Active tab: 'content' | 'challenge' | 'quiz'
  const [activeTab, setActiveTab] = useState<'content' | 'challenge' | 'quiz'>('content');

  useEffect(() => {
    try {
      const stored = localStorage.getItem('user');
      if (stored) setUser(JSON.parse(stored));
    } catch { /* corrupted storage */ }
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

  // Reset challenge state when lesson changes
  useEffect(() => {
    const challenge = course?.lessons?.[currentLesson]?.coding_challenge;
    if (challenge) {
      setCode(challenge.starter_code || '');
      setCodeOutput('');
      setCodeError('');
      setTestResults([]);
      setChallengePassed(solvedChallenges.has(challenge.id));
      setShowHint(false);
      setHintIndex(0);
    }
    setActiveTab('content');
    resetQuiz();
  }, [currentLesson, course]);

  const lesson = course?.lessons?.[currentLesson];
  const quiz = lesson?.quiz;
  const challenge = lesson?.coding_challenge;

  const runCode = useCallback(async () => {
    if (!code.trim() || isRunning) return;
    setIsRunning(true);
    setCodeOutput('');
    setCodeError('');
    setTestResults([]);
    setChallengePassed(false);

    try {
      const res = await fetch('/api/run-python', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code }),
      });
      const data = await res.json();

      const output = data.output || '';
      const error = data.error || '';
      setCodeOutput(output);
      setCodeError(error);

      // Run tests if challenge exists
      if (challenge && data.success) {
        const results: TestResult[] = (challenge.tests || []).map((test: any) => {
          let passed = false;
          if (test.check === 'output_contains') {
            passed = output.includes(test.value);
          } else if (test.check === 'code_contains') {
            passed = code.includes(test.value);
          } else if (test.check === 'no_error') {
            passed = !error && data.success;
          }
          return {
            passed,
            description_zh: test.description_zh,
            description_en: test.description_en,
          };
        });
        setTestResults(results);

        const allPassed = results.every(r => r.passed);
        setChallengePassed(allPassed);

        // Award points if passed for first time
        if (allPassed && !solvedChallenges.has(challenge.id) && user) {
          // Award points
          const quizRes = await fetch('/api/quiz', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              user_id: user.id,
              quiz_id: `coding-${challenge.id}`,
              score: challenge.points,
              max_score: challenge.points,
              correct: true,
            }),
          });
          const quizData = await quizRes.json();
          if (quizData.success) {
            setTotalPoints(quizData.data.points);
            setSolvedChallenges(prev => new Set([...prev, challenge.id]));
            setAnimationPoints(challenge.points || 0);
            setShowAnimation(true);
          }
        }
      }
    } catch (e: any) {
      setCodeError('Network error: ' + e.message);
    } finally {
      setIsRunning(false);
    }
  }, [code, challenge, isRunning, user, solvedChallenges]);

  const handleSubmitQuiz = async () => {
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
        setAnimationPoints(points);
        setShowAnimation(true);
        setAnsweredQuizzes(prev => new Set([...prev, quiz.id]));
      }
    }
  };

  const handleSendChat = async () => {
    if (!chatInput.trim() || isAiLoading) return;
    const userMsg = chatInput.trim();
    setChatInput('');

    const newMessages = [...chatMessages, { role: 'user', content: userMsg }];
    setChatMessages(newMessages);
    setIsAiLoading(true);

    try {
      // Build lesson context for AI
      const lessonContext = lesson
        ? `Current lesson: "${locale === 'zh' ? lesson.title_zh : lesson.title_en}"\n` +
          (challenge ? `Current coding challenge: ${locale === 'zh' ? challenge.description_zh : challenge.description_en}\n` +
          `Student's current code:\n${code}` : '')
        : '';

      const res = await fetch('/api/ai-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: newMessages.slice(-10), // last 10 messages for context
          lessonContext,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setChatMessages(msgs => [...msgs, { role: 'ai', content: data.message }]);
      }
    } catch {
      setChatMessages(msgs => [...msgs, { role: 'ai', content: '抱歉，連接失敗了，請稍後再試。\nSorry, connection failed. Please try again.' }]);
    } finally {
      setIsAiLoading(false);
      setTimeout(() => chatEndRef.current?.scrollIntoView({ behavior: 'smooth' }), 100);
    }
  };

  const resetQuiz = () => {
    setSelectedOption(null);
    setSubmitted(false);
    setQuizResult(null);
  };

  const goNext = () => {
    if (currentLesson < (course?.lessons?.length || 0) - 1) {
      setCurrentLesson(l => l + 1);
    }
  };

  const goPrev = () => {
    if (currentLesson > 0) {
      setCurrentLesson(l => l - 1);
    }
  };

  const showNextHint = () => {
    const hints = locale === 'zh' ? challenge?.hints_zh : challenge?.hints_en;
    if (hints && hintIndex < hints.length - 1) {
      setHintIndex(i => i + 1);
    }
    setShowHint(true);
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
  const hints = isZh ? challenge?.hints_zh : challenge?.hints_en;

  return (
    <div className="min-h-screen tech-grid">
      {showAnimation && (
        <PointsRewardAnimation
          points={animationPoints}
          onComplete={() => setShowAnimation(false)}
        />
      )}

      <div className="max-w-7xl mx-auto px-4 py-6">
        {/* Header */}
        <div className="mb-4">
          <button onClick={() => router.push('/courses')} className="text-gray-400 hover:text-[#00D4FF] text-sm mb-2 flex items-center gap-1 transition-colors">
            ← {isZh ? '返回課程列表' : 'Back to Courses'}
          </button>
          <h1 className="text-2xl font-bold text-white">{title}</h1>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
          {/* Lesson list sidebar */}
          <div className="lg:col-span-1">
            <div className="glass-card p-4 sticky top-4">
              <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">
                {isZh ? '章節列表' : 'Lessons'}
              </h3>
              <div className="space-y-1">
                {course.lessons?.map((l: any, i: number) => (
                  <button
                    key={l.id}
                    onClick={() => setCurrentLesson(i)}
                    className={`w-full text-left p-2.5 rounded-lg text-sm transition-all ${
                      i === currentLesson
                        ? 'bg-[rgba(0,212,255,0.15)] text-[#00D4FF] border border-[rgba(0,212,255,0.3)]'
                        : 'text-gray-400 hover:bg-white/5 hover:text-gray-200'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      {l.completed ? (
                        <IconCheck className="w-3.5 h-3.5 flex-shrink-0 text-[#00FF88]" />
                      ) : (
                        <div className={`w-3.5 h-3.5 rounded-full border flex-shrink-0 ${i === currentLesson ? 'border-[#00D4FF]' : 'border-gray-600'}`} />
                      )}
                      <span className="truncate text-xs">{isZh ? l.title_zh : l.title_en}</span>
                    </div>
                  </button>
                ))}
              </div>

              {user && (
                <div className="mt-4 pt-4 border-t border-[rgba(255,255,255,0.08)] text-center">
                  <div className="text-xs text-gray-500 mb-1">{isZh ? '我的積分' : 'My Points'}</div>
                  <div className="text-2xl font-bold font-mono text-[#FFD700]">{totalPoints || user.points || 0}</div>
                  <div className="text-xs text-gray-500">pts</div>
                </div>
              )}
            </div>
          </div>

          {/* Main content area */}
          <div className="lg:col-span-2 space-y-4">
            {/* Tabs */}
            <div className="flex gap-1 glass-card p-1">
              {[
                { key: 'content', zh: '📖 學習內容', en: '📖 Content' },
                ...(challenge ? [{ key: 'challenge', zh: '💻 代碼挑戰', en: '💻 Challenge' }] : []),
                ...(quiz ? [{ key: 'quiz', zh: '📝 測驗', en: '📝 Quiz' }] : []),
              ].map((tab) => (
                <button
                  key={tab.key}
                  onClick={() => setActiveTab(tab.key as any)}
                  className={`flex-1 px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                    activeTab === tab.key
                      ? 'bg-[rgba(0,212,255,0.15)] text-[#00D4FF] border border-[rgba(0,212,255,0.3)]'
                      : 'text-gray-400 hover:text-gray-200'
                  }`}
                >
                  {isZh ? tab.zh : tab.en}
                </button>
              ))}
            </div>

            {/* Content Tab */}
            {activeTab === 'content' && (
              <div className="glass-card p-6">
                <h2 className="text-lg font-bold text-white mb-4 pb-3 border-b border-[rgba(255,255,255,0.08)]">
                  {lessonTitle}
                </h2>
                <div
                  className="lesson-content"
                  dangerouslySetInnerHTML={{ __html: renderMarkdown(lessonContent || '') }}
                />
                {challenge && (
                  <div className="mt-6 pt-4 border-t border-[rgba(255,255,255,0.08)]">
                    <button
                      onClick={() => setActiveTab('challenge')}
                      className="btn-primary w-full"
                    >
                      {isZh ? '開始代碼挑戰 →' : 'Start Coding Challenge →'}
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Challenge Tab */}
            {activeTab === 'challenge' && challenge && (
              <div className="space-y-4">
                {/* Challenge description */}
                <div className="glass-card p-5">
                  <div className="flex items-start justify-between mb-3">
                    <h3 className="text-base font-semibold text-white flex items-center gap-2">
                      <span>💻</span>
                      {isZh ? challenge.title_zh : challenge.title_en}
                    </h3>
                    <span className="text-xs font-mono text-[#FFD700] bg-[rgba(255,215,0,0.1)] border border-[rgba(255,215,0,0.2)] px-2 py-0.5 rounded">
                      +{challenge.points} pts
                    </span>
                  </div>
                  <div className="text-gray-300 text-sm leading-relaxed whitespace-pre-wrap">
                    {isZh ? challenge.description_zh : challenge.description_en}
                  </div>

                  {/* Hints */}
                  {hints && hints.length > 0 && (
                    <div className="mt-4">
                      {showHint && (
                        <div className="bg-[rgba(108,99,255,0.1)] border border-[rgba(108,99,255,0.2)] rounded-lg p-3 mb-2">
                          <div className="text-xs text-[#6C63FF] font-mono mb-1">
                            💡 {isZh ? `提示 ${hintIndex + 1}/${hints.length}` : `Hint ${hintIndex + 1}/${hints.length}`}
                          </div>
                          <div className="text-sm text-gray-300">{hints[hintIndex]}</div>
                        </div>
                      )}
                      <div className="flex gap-2">
                        <button
                          onClick={showNextHint}
                          disabled={showHint && hintIndex >= hints.length - 1}
                          className="text-xs px-3 py-1.5 rounded-lg border border-[rgba(108,99,255,0.3)] text-[#6C63FF] hover:bg-[rgba(108,99,255,0.1)] transition-all disabled:opacity-40"
                        >
                          {!showHint ? (isZh ? '💡 顯示提示' : '💡 Show Hint') : hintIndex < hints.length - 1 ? (isZh ? '下一個提示' : 'Next Hint') : (isZh ? '沒有更多提示' : 'No more hints')}
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {/* Code Editor */}
                <div className="glass-card p-4">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full bg-red-500" />
                      <div className="w-3 h-3 rounded-full bg-yellow-500" />
                      <div className="w-3 h-3 rounded-full bg-green-500" />
                      <span className="text-xs text-gray-500 ml-2 font-mono">solution.py</span>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => setCode(challenge.starter_code || '')}
                        className="text-xs px-2.5 py-1 rounded border border-gray-700 text-gray-400 hover:text-gray-200 transition-colors"
                      >
                        {isZh ? '重置' : 'Reset'}
                      </button>
                      <button
                        onClick={runCode}
                        disabled={isRunning || !code.trim()}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all disabled:opacity-40"
                        style={{ background: 'linear-gradient(135deg, #00D4FF, #0066FF)', color: 'white' }}
                      >
                        {isRunning ? (
                          <><span className="animate-spin">⟳</span> {isZh ? '執行中...' : 'Running...'}</>
                        ) : (
                          <>▶ {isZh ? '執行代碼' : 'Run Code'}</>
                        )}
                      </button>
                    </div>
                  </div>

                  <CodeEditor value={code} onChange={setCode} />
                </div>

                {/* Output */}
                {(codeOutput || codeError || testResults.length > 0) && (
                  <div className="glass-card p-4 space-y-3">
                    {/* Console output */}
                    {(codeOutput || codeError) && (
                      <div>
                        <div className="text-xs text-gray-500 font-mono mb-2">
                          {isZh ? '📟 輸出結果' : '📟 Output'}
                        </div>
                        <div
                          className="code-block text-sm"
                          style={{ minHeight: '60px', whiteSpace: 'pre-wrap' }}
                        >
                          {codeOutput && <span style={{ color: '#a8dadc' }}>{codeOutput}</span>}
                          {codeError && <span style={{ color: '#ff6b6b' }}>{codeError}</span>}
                        </div>
                      </div>
                    )}

                    {/* Test results */}
                    {testResults.length > 0 && (
                      <div>
                        <div className="text-xs text-gray-500 font-mono mb-2">
                          {isZh ? '🧪 測試結果' : '🧪 Test Results'}
                        </div>
                        <div className="space-y-1.5">
                          {testResults.map((r, i) => (
                            <div
                              key={i}
                              className={`flex items-center gap-2 p-2 rounded-lg text-xs ${
                                r.passed
                                  ? 'bg-[rgba(0,255,136,0.08)] border border-[rgba(0,255,136,0.2)] text-[#00FF88]'
                                  : 'bg-red-900/10 border border-red-500/20 text-red-400'
                              }`}
                            >
                              <span>{r.passed ? '✅' : '❌'}</span>
                              <span>{isZh ? r.description_zh : r.description_en}</span>
                            </div>
                          ))}
                        </div>

                        {challengePassed && (
                          <div className="mt-3 p-3 rounded-lg bg-[rgba(0,255,136,0.1)] border border-[rgba(0,255,136,0.3)] text-center">
                            <div className="text-[#00FF88] font-semibold">
                              🎉 {isZh ? '挑戰完成！' : 'Challenge Completed!'}
                              {solvedChallenges.has(challenge.id) && (
                                <span className="ml-2 text-[#FFD700]">+{challenge.points} pts</span>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* Quiz Tab */}
            {activeTab === 'quiz' && quiz && (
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
                      onClick={handleSubmitQuiz}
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
            <div className="glass-card flex flex-col sticky top-4" style={{ height: 'calc(100vh - 120px)', maxHeight: '650px' }}>
              {/* Header */}
              <div className="p-4 border-b border-[rgba(0,212,255,0.1)] flex items-center gap-2 flex-shrink-0">
                <IconAI className="w-5 h-5" />
                <div>
                  <div className="text-sm font-semibold text-white">{isZh ? 'AI 智能助教' : 'AI Smart Tutor'}</div>
                  <div className="flex items-center gap-1">
                    <div className="w-1.5 h-1.5 rounded-full bg-[#00FF88] animate-pulse" />
                    <span className="text-xs text-[#00FF88]">{isAiLoading ? (isZh ? '思考中...' : 'Thinking...') : 'Online'}</span>
                  </div>
                </div>
              </div>

              {/* Info banner */}
              <div className="px-3 py-2 bg-[rgba(108,99,255,0.08)] border-b border-[rgba(108,99,255,0.15)] flex-shrink-0">
                <p className="text-xs text-[#6C63FF]">
                  {isZh ? '🧠 蘇格拉底式教學：我會引導你思考，不直接給答案' : '🧠 Socratic method: I\'ll guide your thinking, not give direct answers'}
                </p>
              </div>

              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-3 space-y-3 min-h-0">
                {chatMessages.map((msg, i) => (
                  <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[90%] rounded-xl px-3 py-2 text-xs leading-relaxed ${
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
                {isAiLoading && (
                  <div className="flex justify-start">
                    <div className="bg-[rgba(108,99,255,0.15)] border border-[rgba(108,99,255,0.2)] rounded-xl rounded-tl-sm px-3 py-2">
                      <div className="flex gap-1 items-center">
                        <div className="w-1.5 h-1.5 rounded-full bg-[#6C63FF] animate-bounce" style={{ animationDelay: '0ms' }} />
                        <div className="w-1.5 h-1.5 rounded-full bg-[#6C63FF] animate-bounce" style={{ animationDelay: '150ms' }} />
                        <div className="w-1.5 h-1.5 rounded-full bg-[#6C63FF] animate-bounce" style={{ animationDelay: '300ms' }} />
                      </div>
                    </div>
                  </div>
                )}
                <div ref={chatEndRef} />
              </div>

              {/* Quick prompts */}
              <div className="px-3 py-2 border-t border-[rgba(0,212,255,0.08)] flex gap-1 flex-wrap flex-shrink-0">
                {(isZh
                  ? ['我卡住了', '給我提示', '解釋一下']
                  : ['I\'m stuck', 'Give a hint', 'Explain this']
                ).map(prompt => (
                  <button
                    key={prompt}
                    onClick={() => {
                      setChatInput(prompt);
                    }}
                    className="text-xs px-2 py-1 rounded border border-[rgba(0,212,255,0.2)] text-[#00D4FF] hover:bg-[rgba(0,212,255,0.08)] transition-colors"
                  >
                    {prompt}
                  </button>
                ))}
              </div>

              {/* Input */}
              <div className="p-3 border-t border-[rgba(0,212,255,0.1)] flex-shrink-0">
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={chatInput}
                    onChange={e => setChatInput(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && !e.shiftKey && handleSendChat()}
                    placeholder={isZh ? '問我任何問題...' : 'Ask me anything...'}
                    className="input-tech text-xs py-2"
                    disabled={isAiLoading}
                  />
                  <button
                    onClick={handleSendChat}
                    disabled={!chatInput.trim() || isAiLoading}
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
