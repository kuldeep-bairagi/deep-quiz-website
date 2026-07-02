'use client';

import { useEffect, useState, use } from 'react';
import { useRouter } from 'next/navigation';
import { quizAPI } from '@/lib/api';
import { ArrowLeft, Play, Info, HelpCircle, Trophy, Star } from 'lucide-react';

export default function CategoryQuizzesPage({ params }: { params: Promise<{ categoryId: string }> }) {
  const resolvedParams = use(params);
  const categoryId = resolvedParams.categoryId;
  const router = useRouter();
  const [category, setCategory] = useState<any>(null);
  const [quizzes, setQuizzes] = useState<any[]>([]);
  const [selectedQuiz, setSelectedQuiz] = useState<any>(null);
  const [examMode, setExamMode] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (categoryId) {
      quizAPI.getCategoryDetail(categoryId)
        .then(res => {
          setCategory(res);
          setQuizzes(res.quizzes || []);
          setIsLoading(false);
        })
        .catch(err => {
          console.error(err);
          setIsLoading(false);
        });
    }
  }, [categoryId]);

  const handleStartQuiz = async (quizId: string) => {
    try {
      await quizAPI.startQuizSession(quizId);
      router.push(`/quiz/${quizId}?mode=${examMode ? 'exam' : 'instant'}`);
    } catch (err) {
      console.error('Failed to start quiz session', err);
    }
  };

  const getDifficultyColor = (diff: number) => {
    if (diff === 1) return 'var(--success)'; // Easy
    if (diff === 2) return '#f59e0b'; // Medium
    return 'var(--error)'; // Hard
  };

  const getDifficultyLabel = (diff: number) => {
    if (diff === 1) return 'Easy';
    if (diff === 2) return 'Medium';
    return 'Hard';
  };

  if (isLoading) {
    return <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>Loading Quizzes...</div>;
  }

  if (!category) {
    return <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>Category not found.</div>;
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
            
      <div className="container" style={{ padding: 'var(--space-16) var(--space-4)', flex: 1 }}>
        
        {/* Back Button */}
        <button 
          onClick={() => router.push('/dashboard')} 
          style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', marginBottom: 'var(--space-8)', fontSize: 16, fontWeight: 600 }}
        >
          <ArrowLeft size={20} /> Back to Dashboard
        </button>

        {/* Header Section */}
        <div className="card" style={{ padding: 'var(--space-10)', marginBottom: 'var(--space-12)', borderTop: '4px solid var(--primary)' }}>
          <h1 style={{ fontSize: 40, fontWeight: 800, marginBottom: 'var(--space-2)' }}>{category.name}</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: 18, lineHeight: 1.6, maxWidth: 800 }}>{category.description}</p>
        </div>

        {/* Quizzes Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: 'var(--space-6)' }}>
          {quizzes.map((quiz) => (
            <div 
              key={quiz.id}
              className="card"
              style={{ 
                padding: 'var(--space-6)',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                height: 240,
                transition: 'transform 0.2s ease',
                cursor: 'pointer'
              }}
              onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-4px)'}
              onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}
            >
              <div>
                <h3 style={{ fontSize: 22, fontWeight: 700, marginBottom: 'var(--space-3)', color: 'var(--text-primary)' }}>{quiz.name}</h3>
                <p style={{ color: 'var(--text-secondary)', fontSize: 15, lineHeight: 1.5, height: 65, overflow: 'hidden', textOverflow: 'ellipsis', display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical' }}>
                  {quiz.description}
                </p>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 'var(--space-6)' }}>
                <div style={{ display: 'flex', gap: 'var(--space-2)', alignItems: 'center' }}>
                  <span className="badge" style={{ background: 'var(--bg-surface-3)' }}>
                    📝 {quiz.questionCount} Qs
                  </span>
                  <span className="badge" style={{ background: 'var(--bg-surface-3)' }}>
                    🎮 {quiz.playCount || 0} plays
                  </span>
                </div>

                <button 
                  onClick={() => setSelectedQuiz(quiz)}
                  className="btn btn-primary"
                  style={{ 
                    padding: 'var(--space-2) var(--space-4)', 
                    display: 'flex',
                    alignItems: 'center',
                    gap: 'var(--space-1)',
                    fontSize: 14
                  }}
                >
                  Details <Info size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Quiz Details Modal */}
      {selectedQuiz && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(0,0,0,0.85)', backdropFilter: 'blur(8px)' }}>
          <div className="card" style={{ maxWidth: 550, width: '100%', padding: 'var(--space-10)', position: 'relative' }}>
            <h2 style={{ fontSize: 28, fontWeight: 800, marginBottom: 'var(--space-4)' }}>{selectedQuiz.name}</h2>
            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.6, marginBottom: 'var(--space-6)' }}>{selectedQuiz.description}</p>
            
            {/* Stats Row */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 'var(--space-4)', marginBottom: 'var(--space-8)' }}>
              <div style={{ padding: 'var(--space-4)', background: 'var(--bg-surface-2)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-default)', textAlign: 'center' }}>
                <HelpCircle style={{ color: 'var(--primary)', margin: '0 auto var(--space-2) auto' }} />
                <span style={{ fontSize: 12, color: 'var(--text-tertiary)', display: 'block', fontWeight: 700, textTransform: 'uppercase' }}>Questions</span>
                <span style={{ fontWeight: 800, fontSize: 18 }}>{selectedQuiz.questionCount}</span>
              </div>
              <div style={{ padding: 'var(--space-4)', background: 'var(--bg-surface-2)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-default)', textAlign: 'center' }}>
                <Trophy style={{ color: '#f59e0b', margin: '0 auto var(--space-2) auto' }} />
                <span style={{ fontSize: 12, color: 'var(--text-tertiary)', display: 'block', fontWeight: 700, textTransform: 'uppercase' }}>Plays</span>
                <span style={{ fontWeight: 800, fontSize: 18 }}>{selectedQuiz.playCount || 0}</span>
              </div>
              <div style={{ padding: 'var(--space-4)', background: 'var(--bg-surface-2)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-default)', textAlign: 'center' }}>
                <Star style={{ color: 'var(--success)', margin: '0 auto var(--space-2) auto' }} />
                <span style={{ fontSize: 12, color: 'var(--text-tertiary)', display: 'block', fontWeight: 700, textTransform: 'uppercase' }}>Difficulty</span>
                <span style={{ fontWeight: 800, fontSize: 18, color: getDifficultyColor(selectedQuiz.difficulty || 2) }}>
                  {getDifficultyLabel(selectedQuiz.difficulty || 2)}
                </span>
              </div>
            </div>

            {/* Mode Select Section */}
            <div style={{ padding: 'var(--space-5)', background: 'var(--accent-light)', border: '1px solid var(--accent)', borderRadius: 'var(--radius-lg)', marginBottom: 'var(--space-8)' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div>
                  <h4 style={{ fontWeight: 700, color: 'var(--accent)', marginBottom: 'var(--space-1)' }}>Instant Answer Mode</h4>
                  <p style={{ fontSize: 14, color: 'var(--text-primary)', margin: 0 }}>Show correct/incorrect answers instantly on click.</p>
                </div>
                <input 
                  type="checkbox" 
                  checked={!examMode} 
                  onChange={(e) => setExamMode(!e.target.checked)}
                  style={{ width: 24, height: 24, cursor: 'pointer', accentColor: 'var(--primary)' }}
                />
              </div>
            </div>

            {/* Actions */}
            <div style={{ display: 'flex', gap: 'var(--space-4)', justifyContent: 'flex-end' }}>
              <button 
                onClick={() => setSelectedQuiz(null)}
                className="btn btn-secondary"
              >
                Cancel
              </button>
              <button 
                onClick={() => handleStartQuiz(selectedQuiz.id)}
                className="btn btn-primary"
                style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}
              >
                Start Quiz <Play size={16} />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
