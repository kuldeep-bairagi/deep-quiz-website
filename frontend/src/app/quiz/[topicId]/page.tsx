'use client';

import { useEffect, useState, use } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { quizAPI, userAPI, gamificationAPI } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { Clock, LayoutGrid, Play, Pause, Maximize, Minimize, Lightbulb, Bookmark, RefreshCcw, Check, X, ArrowLeft, ArrowRight } from 'lucide-react';

type QuestionState = 'UNANSWERED' | 'ANSWERED' | 'SKIPPED' | 'MARKED_FOR_REVIEW';

export default function QuizPlayerPage({ params }: { params: Promise<{ topicId: string }> }) {
  const resolvedParams = use(params);
  const topicId = resolvedParams.topicId;
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  
  const searchParams = useSearchParams();
  const mode = searchParams?.get('mode') || 'instant';
  
  const [questions, setQuestions] = useState<any[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [questionStates, setQuestionStates] = useState<Record<string, QuestionState>>({});
  
  const [timeLeft, setTimeLeft] = useState(600); // 10 minutes default
  const [isPaused, setIsPaused] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  
  const [isLoading, setIsLoading] = useState(true);
  const [revealedAnswers, setRevealedAnswers] = useState<Record<string, string | null>>({});

  // Initialize and load from local storage
  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.push('/login');
      return;
    }

    if (isAuthenticated && topicId) {
      // Fetch Questions
      quizAPI.getQuizDetail(topicId, mode)
        .then(res => {
          // Shuffle options for each question
          const shuffledQuestions = res.questions.map((q: any) => ({
            ...q,
            options: q.options.sort(() => Math.random() - 0.5)
          }));
          
          setTimeLeft(shuffledQuestions.length * 60); // 1 min per question
          setQuestions(shuffledQuestions);

          // Check offline / local cache
          const cached = localStorage.getItem(`quiz_state_${topicId}`);
          if (cached) {
            try {
              const parsed = JSON.parse(cached);
              setAnswers(parsed.answers || {});
              setQuestionStates(parsed.questionStates || {});
              setCurrentIndex(parsed.currentIndex || 0);
              if (parsed.timeLeft) setTimeLeft(parsed.timeLeft);
            } catch {
              console.error("Cache corrupted");
            }
          } else {
            // Initialize states
            const initialStates: Record<string, QuestionState> = {};
            shuffledQuestions.forEach((q: any) => initialStates[q.id] = 'UNANSWERED');
            setQuestionStates(initialStates);
          }
          
          setIsLoading(false);
        })
        .catch(err => {
          console.error(err);
          setIsLoading(false);
        });
    }
  }, [topicId, isAuthenticated, authLoading, router]);

  // Timer Effect
  useEffect(() => {
    if (isLoading || isPaused || isSubmitting) return;

    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          handleSubmit(); // Auto-submit when time's up
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isLoading, isPaused, isSubmitting]);

  // Auto-Save Effect
  useEffect(() => {
    if (questions.length > 0 && !isLoading) {
      localStorage.setItem(`quiz_state_${topicId}`, JSON.stringify({
        answers,
        questionStates,
        currentIndex,
        timeLeft
      }));
    }
  }, [answers, questionStates, currentIndex, timeLeft, topicId, questions.length, isLoading]);

  // Keyboard Support
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (isPaused || isLoading || isSubmitting) return;
      
      const q = questions[currentIndex];
      if (!q) return;

      if (e.key === 'ArrowRight') handleNext();
      if (e.key === 'ArrowLeft') handlePrevious();
      if (e.key.toLowerCase() === 'f') toggleFullscreen();
      if (e.key.toLowerCase() === 'p') setIsPaused(!isPaused);
      
      const optionIndex = ['a', 'b', 'c', 'd'].indexOf(e.key.toLowerCase());
      if (optionIndex !== -1 && q.options[optionIndex]) {
        handleOptionSelect(q.options[optionIndex].id);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentIndex, questions, isPaused, isLoading, isSubmitting]);

  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const getOptionBorder = (optId: string, correctOptionId: string | null | undefined) => {
    const qId = currentQ.id;
    const selectedId = answers[qId];
    if (selectedId) {
      if (mode === 'instant' && correctOptionId) {
        if (optId === correctOptionId) return '2px solid var(--success)';
        if (selectedId === optId) return '2px solid var(--error)';
        return '1px solid var(--border-default)';
      } else {
        if (selectedId === optId) return '2px solid var(--accent)';
        return '1px solid var(--border-default)';
      }
    }
    return hoveredId === optId ? '1px solid var(--accent-light)' : '1px solid var(--border-default)';
  };

  const getOptionBg = (optId: string, correctOptionId: string | null | undefined) => {
    const qId = currentQ.id;
    const selectedId = answers[qId];
    if (selectedId) {
      if (mode === 'instant' && correctOptionId) {
        if (optId === correctOptionId) return 'rgba(34, 197, 94, 0.1)';
        if (selectedId === optId) return 'rgba(239, 68, 68, 0.1)';
        return 'var(--bg-surface-1)';
      } else {
        if (selectedId === optId) return 'var(--accent-light)';
        return 'var(--bg-surface-1)';
      }
    }
    return hoveredId === optId ? 'var(--bg-surface-2)' : 'var(--bg-surface-1)';
  };

  const getOptionBadgeBg = (optId: string, correctOptionId: string | null | undefined) => {
    const qId = currentQ.id;
    const selectedId = answers[qId];
    if (selectedId) {
      if (mode === 'instant' && correctOptionId) {
        if (optId === correctOptionId) return 'var(--success)';
        if (selectedId === optId) return 'var(--error)';
        return 'var(--bg-surface-3)';
      } else {
        if (selectedId === optId) return 'var(--accent)';
        return 'var(--bg-surface-3)';
      }
    }
    return hoveredId === optId ? 'var(--bg-surface-3)' : 'var(--bg-surface-3)';
  };

  const getOptionBadgeColor = (optId: string, correctOptionId: string | null | undefined) => {
    const qId = currentQ.id;
    const selectedId = answers[qId];
    if (selectedId) {
      if (mode === 'instant' && correctOptionId) {
        if (optId === correctOptionId || selectedId === optId) return '#ffffff';
        return 'var(--text-secondary)';
      } else {
        return selectedId === optId ? '#ffffff' : 'var(--text-primary)';
      }
    }
    return 'var(--text-primary)';
  };

  const getOptionIcon = (optId: string, correctOptionId: string | null | undefined) => {
    if (mode === 'exam') return null;
    const qId = currentQ.id;
    const selectedId = answers[qId];
    if (selectedId && correctOptionId) {
      if (optId === correctOptionId) return <Check size={20} style={{ color: 'var(--success)', marginLeft: 'auto' }} />;
      if (selectedId === optId) return <X size={20} style={{ color: 'var(--error)', marginLeft: 'auto' }} />;
    }
    return null;
  };

  function toggleFullscreen() {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(err => console.log(err));
      setIsFullscreen(true);
    } else {
      document.exitFullscreen();
      setIsFullscreen(false);
    }
  }

  async function handleOptionSelect(optionId: string) {
    const qId = questions[currentIndex].id;
    if (mode === 'instant' && answers[qId]) return;
    setAnswers(prev => ({ ...prev, [qId]: optionId }));
    setQuestionStates(prev => ({ ...prev, [qId]: 'ANSWERED' }));

    if (mode === 'instant') {
      try {
        const result = await quizAPI.validateAnswer(qId, optionId);
        setRevealedAnswers(prev => ({ ...prev, [qId]: result.correctOptionId }));
      } catch (err) {
        console.error('Failed to validate answer', err);
      }
    }
  }

  function handleNext() {
    const qId = questions[currentIndex].id;
    if (!answers[qId] && questionStates[qId] === 'UNANSWERED') {
      setQuestionStates(prev => ({ ...prev, [qId]: 'SKIPPED' }));
    }
    
    setHoveredId(null);
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(currentIndex + 1);
    } else {
      setIsPaused(true); // End of quiz reached
    }
  }

  function handlePrevious() {
    setHoveredId(null);
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
    }
  }

  const handleToggleReview = () => {
    const qId = questions[currentIndex].id;
    setQuestionStates(prev => ({
      ...prev,
      [qId]: prev[qId] === 'MARKED_FOR_REVIEW' ? (answers[qId] ? 'ANSWERED' : 'UNANSWERED') : 'MARKED_FOR_REVIEW'
    }));
  };

  const handleBookmark = async () => {
    const qId = questions[currentIndex].id;
    try {
      if (user) {
        await userAPI.toggleBookmark(user.id, qId);
        toast('Question Bookmarked!', 'success');
      }
    } catch (err: any) {
      toast(err.message || 'Failed to bookmark', 'error');
    }
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    
    try {
      // 1. Submit answers for scoring
      const formattedAnswers = Object.keys(answers).map(qId => ({
        questionId: qId,
        selectedOptionId: answers[qId]
      }));
      
      const res = await quizAPI.submitResult({ topicId: topicId, answers: formattedAnswers });
      
      // Award XP
      const xpEarned = res.xpGained;
      await gamificationAPI.grantXp(xpEarned);
      
      toast(`Quiz Submitted! Score: ${res.score}%. Earned ${xpEarned} XP!`, 'success');
      localStorage.setItem(`last_answers_${topicId}`, JSON.stringify(answers));
      localStorage.removeItem(`quiz_state_${topicId}`);
      if (document.fullscreenElement) document.exitFullscreen();
      
      router.push(`/quiz/${topicId}/results?score=${res.score}&xp=${xpEarned}&correct=${res.correctAnswers}&total=${questions.length}&sessionId=${res.id}`);
    } catch (err: any) {
      toast('Failed to submit quiz: ' + err.message, 'error');
      setIsSubmitting(false);
      setIsPaused(false);
    }
  };

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  if (authLoading || isLoading) {
    return <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>Initializing Advanced Quiz Engine...</div>;
  }

  if (questions.length === 0) {
    return <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>No questions found.</div>;
  }

  const currentQ = questions[currentIndex];
  const progressPercent = ((currentIndex + 1) / questions.length) * 100;

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>

      
      {/* Top Control Bar */}
      <div style={{ 
        display: 'flex', alignItems: 'center', justifyContent: 'space-between', 
        padding: 'var(--space-4) var(--space-6)', borderBottom: '1px solid var(--border-default)', 
        background: 'var(--bg-surface-1)', zIndex: 40 
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-4)' }}>
          <button 
            onClick={() => setIsSidebarOpen(!isSidebarOpen)} 
            className="btn btn-secondary"
            style={{ padding: 'var(--space-2) var(--space-4)', display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}
          >
            <LayoutGrid size={16} /> Grid
          </button>
          <span style={{ fontWeight: 700, fontSize: 16 }}>{currentQ.topic?.name || 'Quiz'}</span>
        </div>
        
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-6)' }}>
          <div style={{ 
            fontFamily: 'monospace', fontSize: 20, fontWeight: 700, 
            padding: 'var(--space-2) var(--space-4)', borderRadius: 'var(--radius-sm)', 
            background: 'var(--bg-surface-3)', display: 'flex', alignItems: 'center', gap: 'var(--space-2)',
            color: timeLeft < 60 ? 'var(--error)' : 'var(--text-primary)' 
          }}>
            <Clock size={20} /> {formatTime(timeLeft)}
          </div>
          <button 
            onClick={() => setIsPaused(!isPaused)} 
            className="btn btn-secondary"
            style={{ padding: 'var(--space-2) var(--space-4)', display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}
            title="Pause (P)"
          >
            {isPaused ? <><Play size={16}/> Resume</> : <><Pause size={16}/> Pause</>}
          </button>
          <button 
            onClick={toggleFullscreen} 
            className="btn btn-secondary"
            style={{ padding: 'var(--space-2) var(--space-4)', display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}
            title="Fullscreen (F)"
          >
            {isFullscreen ? <><Minimize size={16}/> Exit</> : <><Maximize size={16}/> Fullscreen</>}
          </button>
        </div>
      </div>

      {/* Progress Bar */}
      <div style={{ height: 4, background: 'var(--bg-surface-3)', width: '100%', position: 'relative' }}>
        <div 
          style={{ 
            position: 'absolute', top: 0, left: 0, height: '100%', 
            background: 'var(--accent)', transition: 'width 0.3s ease',
            width: `${progressPercent}%` 
          }}
        />
      </div>

      <div style={{ flex: 1, display: 'flex', overflow: 'hidden', position: 'relative' }}>
        
        {/* Navigation Sidebar */}
        {isSidebarOpen && (
          <div style={{ 
            width: 250, borderRight: '1px solid var(--border-default)', 
            background: 'var(--bg-surface-2)', padding: 'var(--space-4)', overflowY: 'auto' 
          }}>
            <h3 style={{ fontWeight: 700, marginBottom: 'var(--space-4)', fontSize: 12, color: 'var(--text-tertiary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Quiz Navigation
            </h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 'var(--space-2)' }}>
              {questions.map((q, idx) => {
                const state = questionStates[q.id];
                let bgColor = 'var(--bg-surface-1)';
                let color = 'var(--text-primary)';
                let border = '1px solid var(--border-default)';

                if (state === 'ANSWERED') { bgColor = 'var(--success)'; color = '#fff'; border = '1px solid var(--success)'; }
                if (state === 'SKIPPED') { bgColor = 'var(--error)'; color = '#fff'; border = '1px solid var(--error)'; }
                if (state === 'MARKED_FOR_REVIEW') { bgColor = '#eab308'; color = '#fff'; border = '1px solid #eab308'; }
                
                return (
                  <button
                    key={q.id}
                    onClick={() => setCurrentIndex(idx)}
                    style={{ 
                      width: '100%', aspectRatio: '1', display: 'flex', alignItems: 'center', justifyContent: 'center', 
                      borderRadius: 'var(--radius-sm)', fontWeight: 700, fontSize: 14,
                      background: bgColor, color, border,
                      boxShadow: currentIndex === idx ? '0 0 0 2px var(--bg-surface-1), 0 0 0 4px var(--accent)' : 'none',
                      cursor: 'pointer'
                    }}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>
            
            <div style={{ marginTop: 'var(--space-8)', display: 'flex', flexDirection: 'column', gap: 'var(--space-2)', fontSize: 12, color: 'var(--text-secondary)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}><span style={{ width: 12, height: 12, background: 'var(--bg-surface-1)', border: '1px solid var(--border-default)', borderRadius: 2 }}></span> Unanswered</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}><span style={{ width: 12, height: 12, background: 'var(--success)', borderRadius: 2 }}></span> Answered</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}><span style={{ width: 12, height: 12, background: 'var(--error)', borderRadius: 2 }}></span> Skipped</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}><span style={{ width: 12, height: 12, background: '#eab308', borderRadius: 2 }}></span> Review</div>
            </div>
          </div>
        )}

        {/* Main Quiz Area */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', padding: 'var(--space-8)', position: 'relative', overflowY: 'auto' }}>
          {isPaused ? (
            <div style={{ 
              position: 'absolute', inset: 0, zIndex: 50, background: 'var(--bg-background)', 
              display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' 
            }}>
              <h2 style={{ fontSize: 48, fontWeight: 800, marginBottom: 'var(--space-4)' }}>Quiz Paused</h2>
              <button onClick={() => setIsPaused(false)} className="btn btn-primary" style={{ padding: 'var(--space-4) var(--space-8)', fontSize: 18 }}>
                Resume Quiz
              </button>
            </div>
          ) : null}

          <div style={{ maxWidth: 800, margin: '0 auto', width: '100%', flex: 1, display: 'flex', flexDirection: 'column' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-8)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-4)' }}>
                <span style={{ color: 'var(--accent)', fontWeight: 700, letterSpacing: '0.05em', textTransform: 'uppercase', fontSize: 14 }}>
                  Question {currentIndex + 1} of {questions.length}
                </span>
                {currentQ.isSpacedRepetition && (
                  <span className="badge" style={{ background: 'rgba(234, 179, 8, 0.1)', color: '#eab308' }} title="You missed this question in a previous attempt.">
                    <RefreshCcw size={12} style={{ marginRight: 4 }} /> REVIEW
                  </span>
                )}
              </div>
              <button 
                onClick={handleBookmark} 
                className="btn btn-secondary btn-sm"
                style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}
              >
                <Bookmark size={14} /> Bookmark
              </button>
            </div>
            
            <h2 style={{ fontSize: 28, fontWeight: 500, marginBottom: 'var(--space-10)', lineHeight: 1.4 }}>
              {currentQ.content}
            </h2>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)', marginBottom: 'auto' }}>
              {currentQ.options.map((opt: any, i: number) => {
                const isAnswered = !!answers[currentQ.id];
                const letters = ['A', 'B', 'C', 'D'];
                return (
                  <button
                    key={opt.id}
                    disabled={isAnswered}
                    onClick={() => handleOptionSelect(opt.id)}
                    onMouseEnter={() => !isAnswered && setHoveredId(opt.id)}
                    onMouseLeave={() => setHoveredId(null)}
                    style={{
                      width: '100%', display: 'flex', alignItems: 'center', padding: 'var(--space-5)',
                      borderRadius: 'var(--radius-lg)', border: getOptionBorder(opt.id, revealedAnswers[currentQ.id]),
                      background: getOptionBg(opt.id, revealedAnswers[currentQ.id]),
                      color: 'var(--text-primary)', textAlign: 'left', cursor: isAnswered ? 'default' : 'pointer',
                      transition: 'all 0.2s ease'
                    }}
                  >
                    <span style={{
                      width: 36, height: 36, minWidth: 36, borderRadius: 'var(--radius-md)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, marginRight: 'var(--space-4)',
                      background: getOptionBadgeBg(opt.id, revealedAnswers[currentQ.id]),
                      color: getOptionBadgeColor(opt.id, revealedAnswers[currentQ.id])
                    }}>
                      {letters[i]}
                    </span>
                    <span style={{ fontSize: 16, flex: 1, lineHeight: 1.5 }}>{opt.content}</span>
                    {getOptionIcon(opt.id, revealedAnswers[currentQ.id])}
                  </button>
                );
              })}

              {answers[currentQ.id] && (
                <div style={{
                  background: 'var(--accent-light)', border: '1px solid var(--accent)', borderRadius: 'var(--radius-lg)',
                  padding: 'var(--space-6)', marginTop: 'var(--space-6)'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', marginBottom: 'var(--space-2)' }}>
                    <Lightbulb size={20} style={{ color: 'var(--accent)' }} />
                    <span style={{ fontWeight: 700, color: 'var(--accent)', textTransform: 'uppercase', fontSize: 12, letterSpacing: '0.05em' }}>Explanation</span>
                  </div>
                  <p style={{ color: 'var(--text-primary)', fontSize: 15, lineHeight: 1.6 }}>
                    {currentQ.explanation || "No explanation provided for this question."}
                  </p>
                </div>
              )}
            </div>
            
            {/* Bottom Navigation */}
            <div style={{ 
              marginTop: 'var(--space-12)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', 
              borderTop: '1px solid var(--border-default)', paddingTop: 'var(--space-6)' 
            }}>
              <button 
                onClick={handlePrevious} 
                disabled={currentIndex === 0} 
                className="btn btn-secondary"
                style={{ padding: 'var(--space-3) var(--space-6)', display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}
              >
                <ArrowLeft size={16} /> Previous
              </button>
              
              <div style={{ display: 'flex', gap: 'var(--space-4)' }}>
                <button 
                  onClick={handleToggleReview} 
                  className="btn btn-secondary"
                  style={{ 
                    padding: 'var(--space-3) var(--space-6)', 
                    color: questionStates[currentQ.id] === 'MARKED_FOR_REVIEW' ? '#eab308' : 'var(--text-primary)',
                    borderColor: questionStates[currentQ.id] === 'MARKED_FOR_REVIEW' ? '#eab308' : 'var(--border-default)'
                  }}
                >
                  {questionStates[currentQ.id] === 'MARKED_FOR_REVIEW' ? 'Unmark Review' : 'Mark for Review'}
                </button>
                
                {currentIndex < questions.length - 1 ? (
                  <button 
                    onClick={handleNext} 
                    className="btn btn-primary"
                    style={{ padding: 'var(--space-3) var(--space-6)', display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}
                  >
                    {answers[currentQ.id] ? 'Next' : 'Skip'} <ArrowRight size={16} />
                  </button>
                ) : (
                  <button 
                    onClick={handleSubmit} 
                    disabled={isSubmitting} 
                    className="btn btn-primary"
                    style={{ padding: 'var(--space-3) var(--space-8)' }}
                  >
                    {isSubmitting ? 'Submitting...' : 'Submit Quiz'}
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
