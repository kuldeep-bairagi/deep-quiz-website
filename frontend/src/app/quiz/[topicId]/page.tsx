'use client';

import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { quizAPI, userAPI, gamificationAPI } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import Navbar from '@/components/layout/Navbar';

type QuestionState = 'UNANSWERED' | 'ANSWERED' | 'SKIPPED' | 'MARKED_FOR_REVIEW';

export default function QuizPlayerPage({ params }: { params: { topicId: string } }) {
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();
  const router = useRouter();
  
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

  // Initialize and load from local storage
  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.push('/login');
      return;
    }

    if (isAuthenticated && params.topicId) {
      // Fetch Questions
      quizAPI.getTopicQuestions(params.topicId)
        .then(res => {
          // Shuffle options for each question
          const shuffledQuestions = res.map((q: any) => ({
            ...q,
            options: q.options.sort(() => Math.random() - 0.5)
          }));
          
          setQuestions(shuffledQuestions);
          setTimeLeft(shuffledQuestions.length * 60); // 1 min per question

          // Check offline / local cache
          const cached = localStorage.getItem(`quiz_state_${params.topicId}`);
          if (cached) {
            try {
              const parsed = JSON.parse(cached);
              setAnswers(parsed.answers || {});
              setQuestionStates(parsed.questionStates || {});
              setCurrentIndex(parsed.currentIndex || 0);
              if (parsed.timeLeft) setTimeLeft(parsed.timeLeft);
            } catch (e) {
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
  }, [params.topicId, isAuthenticated, authLoading, router]);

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
      localStorage.setItem(`quiz_state_${params.topicId}`, JSON.stringify({
        answers,
        questionStates,
        currentIndex,
        timeLeft
      }));
    }
  }, [answers, questionStates, currentIndex, timeLeft, params.topicId, questions.length, isLoading]);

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

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(err => console.log(err));
      setIsFullscreen(true);
    } else {
      document.exitFullscreen();
      setIsFullscreen(false);
    }
  };

  const handleOptionSelect = (optionId: string) => {
    const qId = questions[currentIndex].id;
    setAnswers(prev => ({ ...prev, [qId]: optionId }));
    setQuestionStates(prev => ({ ...prev, [qId]: 'ANSWERED' }));
  };

  const handleNext = () => {
    const qId = questions[currentIndex].id;
    if (questionStates[qId] === 'UNANSWERED') {
      setQuestionStates(prev => ({ ...prev, [qId]: 'SKIPPED' }));
    }
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(prev => prev + 1);
    }
  };

  const handlePrevious = () => {
    if (currentIndex > 0) {
      setCurrentIndex(prev => prev - 1);
    }
  };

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
      if (user) await userAPI.toggleBookmark(user.id, qId);
      // We don't actively show bookmark state in quiz player to keep it simple, 
      // but the API call succeeds and saves it for Library tab.
      alert('Question Bookmarked!');
    } catch (err) {
      console.error(err);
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
      
      const res = await quizAPI.submitResult({ topicId: params.topicId, answers: formattedAnswers });

      // 2. Grant XP based on score (e.g. 10 XP per correct answer)
      if (res.correctAnswers > 0) {
        try {
          const xpGained = res.correctAnswers * 10;
          await gamificationAPI.grantXp(xpGained);
        } catch (e) {
          console.error("Failed to grant XP", e);
        }
      }

      localStorage.removeItem(`quiz_state_${params.topicId}`);
      if (document.fullscreenElement) document.exitFullscreen();
      
      router.push(`/dashboard`);
    } catch (err: any) {
      alert('Failed to submit quiz: ' + err.message);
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
    return <div className="min-h-screen bg-[var(--bg-primary)] flex items-center justify-center text-white"><Navbar/>Initializing Advanced Quiz Engine...</div>;
  }

  if (questions.length === 0) {
    return <div className="min-h-screen bg-[var(--bg-primary)] flex items-center justify-center text-white"><Navbar/>No questions found.</div>;
  }

  const currentQ = questions[currentIndex];
  const progressPercent = ((currentIndex + 1) / questions.length) * 100;

  return (
    <div className="min-h-screen bg-[var(--bg-primary)] text-white flex flex-col">
      {!isFullscreen && <Navbar />}
      
      {/* Top Control Bar */}
      <div className={`flex items-center justify-between px-6 py-4 border-b border-white/10 bg-white/5 backdrop-blur-md z-40 ${!isFullscreen ? 'mt-16' : ''}`}>
        <div className="flex items-center gap-4">
          <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="p-2 bg-white/10 rounded hover:bg-white/20 transition-colors">
            {isSidebarOpen ? '⏹️' : '▶️'} Grid
          </button>
          <span className="font-bold hidden md:inline">{currentQ.topic?.name || 'Quiz'}</span>
        </div>
        
        <div className="flex items-center gap-6">
          <div className={`font-mono text-xl font-bold px-4 py-1 rounded bg-black/50 ${timeLeft < 60 ? 'text-red-400 animate-pulse' : 'text-white'}`}>
            ⏱️ {formatTime(timeLeft)}
          </div>
          <button onClick={() => setIsPaused(!isPaused)} className="p-2 bg-white/10 rounded hover:bg-[var(--accent-primary)] transition-colors" title="Pause (P)">
            {isPaused ? '▶️ Resume' : '⏸️ Pause'}
          </button>
          <button onClick={toggleFullscreen} className="p-2 bg-white/10 rounded hover:bg-white/20 transition-colors hidden md:block" title="Fullscreen (F)">
            {isFullscreen ? '⛶ Exit' : '⛶ Fullscreen'}
          </button>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="h-1 bg-white/10 w-full relative">
        <motion.div 
          className="absolute top-0 left-0 h-full bg-gradient-to-r from-[var(--accent-primary)] to-[var(--accent-secondary)]"
          initial={{ width: 0 }}
          animate={{ width: `${progressPercent}%` }}
        />
      </div>

      <div className="flex-1 flex overflow-hidden relative">
        
        {/* Navigation Sidebar */}
        <AnimatePresence>
          {isSidebarOpen && (
            <motion.div 
              initial={{ x: -300 }}
              animate={{ x: 0 }}
              exit={{ x: -300 }}
              className="w-64 border-r border-white/10 bg-black/20 p-4 overflow-y-auto hidden md:block"
            >
              <h3 className="font-bold mb-4 text-sm text-white/50 uppercase tracking-wider">Quiz Navigation</h3>
              <div className="grid grid-cols-4 gap-2">
                {questions.map((q, idx) => {
                  const state = questionStates[q.id];
                  let bgColor = 'bg-white/10';
                  if (state === 'ANSWERED') bgColor = 'bg-green-500/80';
                  if (state === 'SKIPPED') bgColor = 'bg-red-500/80';
                  if (state === 'MARKED_FOR_REVIEW') bgColor = 'bg-yellow-500/80';
                  
                  return (
                    <button
                      key={q.id}
                      onClick={() => setCurrentIndex(idx)}
                      className={`w-10 h-10 flex items-center justify-center rounded font-bold transition-all ${bgColor} ${currentIndex === idx ? 'ring-2 ring-white scale-110' : 'hover:opacity-80'}`}
                    >
                      {idx + 1}
                    </button>
                  );
                })}
              </div>
              
              <div className="mt-8 space-y-2 text-xs text-white/50">
                <div className="flex items-center gap-2"><span className="w-3 h-3 bg-white/10 rounded"></span> Unanswered</div>
                <div className="flex items-center gap-2"><span className="w-3 h-3 bg-green-500/80 rounded"></span> Answered</div>
                <div className="flex items-center gap-2"><span className="w-3 h-3 bg-red-500/80 rounded"></span> Skipped</div>
                <div className="flex items-center gap-2"><span className="w-3 h-3 bg-yellow-500/80 rounded"></span> Review</div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Main Quiz Area */}
        <div className="flex-1 flex flex-col p-6 md:p-12 relative overflow-y-auto">
          {isPaused ? (
            <div className="absolute inset-0 z-50 bg-[var(--bg-primary)]/95 backdrop-blur flex flex-col items-center justify-center">
              <h2 className="text-4xl font-black mb-4">Quiz Paused</h2>
              <button onClick={() => setIsPaused(false)} className="px-8 py-3 bg-[var(--accent-primary)] rounded-xl font-bold text-lg hover:opacity-90">Resume Quiz</button>
            </div>
          ) : null}

          <div className="max-w-3xl mx-auto w-full flex-1 flex flex-col">
            <div className="flex justify-between items-center mb-6">
              <span className="text-[var(--accent-primary)] font-bold tracking-widest uppercase text-sm">
                Question {currentIndex + 1} of {questions.length}
              </span>
              <button onClick={handleBookmark} className="text-sm px-3 py-1 bg-white/10 rounded-full hover:bg-white/20 transition-colors">
                🔖 Bookmark
              </button>
            </div>
            
            <h2 className="text-2xl md:text-3xl font-medium mb-10 leading-tight">
              {currentQ.content}
            </h2>

            <div className="space-y-4 mb-auto">
              {currentQ.options.map((opt: any, i: number) => {
                const isSelected = answers[currentQ.id] === opt.id;
                const letters = ['A', 'B', 'C', 'D'];
                return (
                  <button
                    key={opt.id}
                    onClick={() => handleOptionSelect(opt.id)}
                    className={`w-full flex items-center p-4 rounded-xl border transition-all text-left group
                      ${isSelected ? 'bg-[var(--accent-primary)]/20 border-[var(--accent-primary)]' : 'bg-white/5 border-white/10 hover:bg-white/10 hover:border-white/30'}`}
                  >
                    <span className={`w-8 h-8 rounded flex items-center justify-center font-bold mr-4 text-sm transition-colors
                      ${isSelected ? 'bg-[var(--accent-primary)] text-white' : 'bg-white/10 text-white/50 group-hover:text-white'}`}>
                      {letters[i]}
                    </span>
                    <span className="text-lg">{opt.content}</span>
                  </button>
                );
              })}
            </div>
            
            {/* Bottom Navigation */}
            <div className="mt-12 flex items-center justify-between border-t border-white/10 pt-6">
              <button onClick={handlePrevious} disabled={currentIndex === 0} className="px-6 py-3 bg-white/5 hover:bg-white/10 rounded-xl font-bold disabled:opacity-30 transition-colors">
                &larr; Previous
              </button>
              
              <div className="flex gap-4">
                <button onClick={handleToggleReview} className={`px-6 py-3 rounded-xl font-bold transition-colors ${questionStates[currentQ.id] === 'MARKED_FOR_REVIEW' ? 'bg-yellow-500/20 text-yellow-500' : 'bg-white/5 hover:bg-white/10'}`}>
                  {questionStates[currentQ.id] === 'MARKED_FOR_REVIEW' ? 'Unmark Review' : 'Mark for Review'}
                </button>
                
                {currentIndex < questions.length - 1 ? (
                  <button onClick={handleNext} className="px-6 py-3 bg-white/10 hover:bg-[var(--accent-primary)] rounded-xl font-bold transition-colors">
                    {answers[currentQ.id] ? 'Next &rarr;' : 'Skip &rarr;'}
                  </button>
                ) : (
                  <button onClick={handleSubmit} disabled={isSubmitting} className="px-8 py-3 bg-gradient-to-r from-green-500 to-emerald-600 rounded-xl font-bold hover:opacity-90 disabled:opacity-50 transition-opacity">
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
