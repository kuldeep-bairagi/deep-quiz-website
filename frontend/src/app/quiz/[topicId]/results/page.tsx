'use client';

import { useEffect, useState, use } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { quizAPI } from '@/lib/api';
import { RotateCcw, CheckCircle2, XCircle, Award, Target, Coins, Home, Lightbulb, Check, X } from 'lucide-react';

export default function QuizResultsPage({ params }: { params: Promise<{ topicId: string }> }) {
  const resolvedParams = use(params);
  const topicId = resolvedParams.topicId;
  const router = useRouter();
  const searchParams = useSearchParams();

  const score = parseInt(searchParams.get('score') || '0');
  const xp = parseInt(searchParams.get('xp') || '0');
  const correct = parseInt(searchParams.get('correct') || '0');
  const total = parseInt(searchParams.get('total') || '0');

  const [quiz, setQuiz] = useState<any>(null);
  const [userAnswers, setUserAnswers] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (topicId) {
      // Load selected answers from local storage
      const savedAnswers = localStorage.getItem(`last_answers_${topicId}`);
      if (savedAnswers) {
        setUserAnswers(JSON.parse(savedAnswers));
      }

      // Fetch Quiz Details
      quizAPI.getQuizDetail(topicId)
        .then(res => {
          setQuiz(res);
          setIsLoading(false);
        })
        .catch(err => {
          console.error(err);
          setIsLoading(false);
        });
    }
  }, [topicId]);

  const handleRetry = () => {
    localStorage.removeItem(`last_answers_${topicId}`);
    localStorage.removeItem(`quiz_state_${topicId}`);
    router.push(`/dashboard/categories`);
  };

  if (isLoading) {
    return <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>Loading Results...</div>;
  }

  const accuracy = total > 0 ? Math.round((correct / total) * 100) : 0;

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      
      <div style={{ maxWidth: 900, width: '100%', margin: '0 auto', padding: 'var(--space-12) var(--space-4)', flex: 1 }}>
        
        {/* Score Header Panel */}
        <div className="card" style={{ padding: 'var(--space-12) var(--space-8)', textAlign: 'center', marginBottom: 'var(--space-10)', borderTop: '4px solid var(--success)' }}>
          <div 
            style={{ 
              display: 'inline-flex', alignItems: 'center', justifyContent: 'center', 
              width: 120, height: 120, borderRadius: 'var(--radius-full)', 
              background: 'rgba(34, 197, 94, 0.1)', border: '4px solid var(--success)', 
              color: 'var(--success)', fontSize: 40, fontWeight: 800, marginBottom: 'var(--space-6)' 
            }}
          >
            {score}%
          </div>
          
          <h1 style={{ fontSize: 36, fontWeight: 800, marginBottom: 'var(--space-2)' }}>Quiz Completed!</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: 18, marginBottom: 'var(--space-8)' }}>You did an amazing job on <strong>{quiz?.name}</strong></p>

          {/* Stats Badges */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 'var(--space-4)', maxWidth: 500, margin: '0 auto' }}>
            <div style={{ padding: 'var(--space-4)', background: 'var(--bg-surface-2)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-default)' }}>
              <Target style={{ color: 'var(--accent)', margin: '0 auto var(--space-2) auto' }} size={24} />
              <span style={{ fontSize: 12, color: 'var(--text-secondary)', display: 'block', fontWeight: 600 }}>Accuracy</span>
              <span style={{ fontWeight: 800, fontSize: 18 }}>{accuracy}%</span>
            </div>
            <div style={{ padding: 'var(--space-4)', background: 'var(--bg-surface-2)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-default)' }}>
              <Award style={{ color: '#f59e0b', margin: '0 auto var(--space-2) auto' }} size={24} />
              <span style={{ fontSize: 12, color: 'var(--text-secondary)', display: 'block', fontWeight: 600 }}>XP Gained</span>
              <span style={{ fontWeight: 800, fontSize: 18 }}>+{xp}</span>
            </div>
            <div style={{ padding: 'var(--space-4)', background: 'var(--bg-surface-2)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-default)' }}>
              <Coins style={{ color: '#eab308', margin: '0 auto var(--space-2) auto' }} size={24} />
              <span style={{ fontSize: 12, color: 'var(--text-secondary)', display: 'block', fontWeight: 600 }}>Correct</span>
              <span style={{ fontWeight: 800, fontSize: 18 }}>{correct} / {total}</span>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div style={{ display: 'flex', gap: 'var(--space-4)', justifyItems: 'center', justifyContent: 'center', marginBottom: 'var(--space-12)' }}>
          <button 
            onClick={handleRetry}
            className="btn btn-secondary"
            style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', padding: 'var(--space-3) var(--space-8)' }}
          >
            <RotateCcw size={18} /> Review Library
          </button>
          <button 
            onClick={() => router.push('/dashboard')}
            className="btn btn-primary"
            style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', padding: 'var(--space-3) var(--space-8)' }}
          >
            <Home size={18} /> Go Dashboard
          </button>
        </div>

        {/* Detailed Question Review */}
        <h2 style={{ fontSize: 24, fontWeight: 700, marginBottom: 'var(--space-6)', borderBottom: '1px solid var(--border-default)', paddingBottom: 'var(--space-3)' }}>
          Question Review
        </h2>
        
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
          {quiz?.questions.map((q: any, idx: number) => {
            const selectedOptId = userAnswers[q.id];
            const isCorrect = q.options.find((o: any) => o.id === selectedOptId)?.isCorrect;

            return (
              <div 
                key={q.id} 
                className="card" 
                style={{ 
                  borderLeft: `4px solid ${isCorrect ? 'var(--success)' : 'var(--error)'}`,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 'var(--space-4)' }}>
                  <span style={{ fontWeight: 700, color: 'var(--text-secondary)', fontSize: 14 }}>Question {idx + 1}</span>
                  {isCorrect ? (
                    <span style={{ color: 'var(--success)', display: 'flex', alignItems: 'center', gap: 'var(--space-1)', fontSize: 14, fontWeight: 700 }}>
                      <CheckCircle2 size={16} /> Correct
                    </span>
                  ) : (
                    <span style={{ color: 'var(--error)', display: 'flex', alignItems: 'center', gap: 'var(--space-1)', fontSize: 14, fontWeight: 700 }}>
                      <XCircle size={16} /> Incorrect
                    </span>
                  )}
                </div>

                <p style={{ fontSize: 18, fontWeight: 500, marginBottom: 'var(--space-6)', lineHeight: 1.5 }}>{q.content}</p>

                {/* Options List */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)', marginBottom: 'var(--space-6)' }}>
                  {q.options.map((opt: any) => {
                    let border = '1px solid var(--border-default)';
                    let bg = 'var(--bg-surface-2)';
                    let icon = null;
                    
                    if (opt.isCorrect) {
                      border = '1px solid var(--success)';
                      bg = 'rgba(34, 197, 94, 0.1)';
                      icon = <Check size={18} style={{ color: 'var(--success)' }} />;
                    } else if (opt.id === selectedOptId) {
                      border = '1px solid var(--error)';
                      bg = 'rgba(239, 68, 68, 0.1)';
                      icon = <X size={18} style={{ color: 'var(--error)' }} />;
                    }

                    return (
                      <div 
                        key={opt.id}
                        style={{ 
                          padding: 'var(--space-4) var(--space-5)', 
                          borderRadius: 'var(--radius-md)', 
                          border, background: bg,
                          fontSize: 15,
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center'
                        }}
                      >
                        <span>{opt.content}</span>
                        {icon}
                      </div>
                    );
                  })}
                </div>

                {/* Explanation Block */}
                <div style={{ padding: 'var(--space-4) var(--space-5)', background: 'var(--accent-light)', border: '1px solid var(--accent)', borderRadius: 'var(--radius-lg)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', marginBottom: 'var(--space-2)' }}>
                    <Lightbulb size={16} style={{ color: 'var(--accent)' }} />
                    <span style={{ fontWeight: 700, color: 'var(--accent)', fontSize: 12, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Explanation</span>
                  </div>
                  <p style={{ margin: 0, fontSize: 14, color: 'var(--text-primary)', lineHeight: 1.5 }}>{q.explanation}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
