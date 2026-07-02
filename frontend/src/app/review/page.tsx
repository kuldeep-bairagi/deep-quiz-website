'use client';

import { useEffect, useState } from 'react';
import { reviewAPI } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';

export default function ReviewMistakesPage() {
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const router = useRouter();
  const [mistakes, setMistakes] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [showAnswer, setShowAnswer] = useState(false);

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.push('/login');
    }
  }, [authLoading, isAuthenticated, router]);

  useEffect(() => {
    if (isAuthenticated) {
      reviewAPI.getMistakes()
        .then(res => {
          setMistakes(res);
          setIsLoading(false);
        })
        .catch(err => {
          console.error(err);
          setIsLoading(false);
        });
    }
  }, [isAuthenticated]);

  if (authLoading || isLoading) {
    return <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>Loading...</div>;
  }

  if (mistakes.length === 0) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: 'var(--space-6)' }}>
        <h2 style={{ fontSize: 36, fontWeight: 900, marginBottom: 'var(--space-4)' }}>No Mistakes! 🎉</h2>
        <p style={{ color: 'var(--text-secondary)' }}>You haven't made any mistakes yet. Keep taking quizzes!</p>
      </div>
    );
  }

  const mistake = mistakes[currentIndex];
  const question = mistake.question;
  const correctOption = question.options.find((o: any) => o.isCorrect);

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <div className="container" style={{ padding: 'var(--space-12) var(--space-6)', flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', maxWidth: 800 }}>
        
        <div style={{ textAlign: 'center', marginBottom: 'var(--space-8)' }}>
          <h1 style={{ fontSize: 32, fontWeight: 800, marginBottom: 'var(--space-2)' }}>Review Mistakes</h1>
          <p style={{ color: 'var(--text-secondary)' }}>Flashcard {currentIndex + 1} of {mistakes.length}</p>
        </div>

        <div className="card" style={{ padding: 'var(--space-12)', minHeight: 400, display: 'flex', flexDirection: 'column' }}>
          
          <div style={{ marginBottom: 'var(--space-8)' }}>
            <span className="badge" style={{ background: 'var(--bg-surface-3)', marginBottom: 'var(--space-4)' }}>
              {question.topic.name}
            </span>
            <h2 style={{ fontSize: 24, fontWeight: 600 }}>{question.content}</h2>
          </div>

          {!showAnswer ? (
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
              <div style={{ padding: 'var(--space-4)', background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.2)', borderRadius: 'var(--radius-xl)', marginBottom: 'var(--space-6)' }}>
                <p style={{ fontSize: 14, color: '#f87171', fontWeight: 700, marginBottom: 'var(--space-1)' }}>You Answered:</p>
                <p>{mistake.chosenOption.content}</p>
              </div>
              <button 
                onClick={() => setShowAnswer(true)}
                className="btn btn-secondary"
                style={{ width: '100%', padding: 'var(--space-4)', marginTop: 'auto' }}
              >
                Reveal Correct Answer
              </button>
            </div>
          ) : (
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
              <div style={{ padding: 'var(--space-4)', background: 'rgba(34, 197, 94, 0.1)', border: '1px solid rgba(34, 197, 94, 0.2)', borderRadius: 'var(--radius-xl)', marginBottom: 'var(--space-6)' }}>
                <p style={{ fontSize: 14, color: 'var(--success)', fontWeight: 700, marginBottom: 'var(--space-1)' }}>Correct Answer:</p>
                <p style={{ fontSize: 20, fontWeight: 600 }}>{correctOption?.content}</p>
              </div>

              <div style={{ marginTop: 'auto', display: 'flex', gap: 'var(--space-4)' }}>
                <button 
                  onClick={() => {
                    setShowAnswer(false);
                    setCurrentIndex((prev) => (prev > 0 ? prev - 1 : mistakes.length - 1));
                  }}
                  className="btn btn-secondary"
                  style={{ flex: 1, padding: 'var(--space-4)' }}
                >
                  Previous
                </button>
                <button 
                  onClick={() => {
                    setShowAnswer(false);
                    setCurrentIndex((prev) => (prev < mistakes.length - 1 ? prev + 1 : 0));
                  }}
                  className="btn btn-primary"
                  style={{ flex: 1, padding: 'var(--space-4)' }}
                >
                  Next Flashcard
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
