'use client';

import { useState, useEffect } from 'react';
import { aiAPI, quizAPI } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { useRouter } from 'next/navigation';
import { Brain, TrendingDown, BookOpen, Layers } from 'lucide-react';

export default function StudyHub() {
  const { user, isAuthenticated, isLoading } = useAuth();
  const { toast } = useToast();
  const router = useRouter();
  
  const [analysis, setAnalysis] = useState<any>(null);
  const [studyPlan, setStudyPlan] = useState<any>(null);
  const [topics, setTopics] = useState<any[]>([]);
  
  const [isGeneratingPlan, setIsGeneratingPlan] = useState(false);
  const [isGeneratingFlashcards, setIsGeneratingFlashcards] = useState(false);
  
  const [activeFlashcards, setActiveFlashcards] = useState<any[]>([]);
  const [flashcardIndex, setFlashcardIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  
  const [activeTab, setActiveTab] = useState<'analysis' | 'plan' | 'flashcards'>('analysis');

  useEffect(() => {
    async function loadData() {
      try {
        const aRes = await aiAPI.getAnalysis(user!.id);
        setAnalysis(aRes);
        
        const tRes = await quizAPI.getTopics();
        setTopics(tRes);
      } catch (err) {
        console.error(err);
      }
    }

    if (!isLoading && !isAuthenticated) {
      router.push('/login');
      return;
    }
    if (user) {
      loadData();
    }
  }, [isLoading, isAuthenticated, user, router]);

  const handleGeneratePlan = async () => {
    setIsGeneratingPlan(true);
    try {
      const res = await aiAPI.generateStudyPlan();
      setStudyPlan(res);
      setActiveTab('plan');
      toast('Study plan generated successfully!', 'success');
    } catch (err: any) {
      toast(err.message, 'error');
    } finally {
      setIsGeneratingPlan(false);
    }
  };

  const handleGenerateFlashcards = async (topicId: string) => {
    setIsGeneratingFlashcards(true);
    try {
      const cards = await aiAPI.generateFlashcards(topicId);
      setActiveFlashcards(cards);
      setFlashcardIndex(0);
      setIsFlipped(false);
      setActiveTab('flashcards');
    } catch (err: any) {
      toast(err.message, 'error');
    } finally {
      setIsGeneratingFlashcards(false);
    }
  };

  if (isLoading || !user) return null;

  return (
    <div className="container" style={{ padding: 'var(--space-8) var(--space-4)', minHeight: 'calc(100vh - var(--nav-height))' }}>
      
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 'var(--space-4)', marginBottom: 'var(--space-8)' }}>
        <div>
          <h1 style={{ fontSize: 32, fontWeight: 700, marginBottom: 'var(--space-2)' }}>
            AI Study Hub
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: 16 }}>Personalized learning paths driven by Gemini AI.</p>
        </div>
        
        <div style={{ display: 'flex', gap: 'var(--space-2)', background: 'var(--bg-surface-1)', padding: 'var(--space-2)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-default)' }}>
          <button 
            onClick={() => setActiveTab('analysis')} 
            className={`btn ${activeTab === 'analysis' ? 'btn-primary' : 'btn-secondary'}`}
            style={{ minWidth: 100 }}
          >
            Analysis
          </button>
          <button 
            onClick={() => setActiveTab('plan')} 
            className={`btn ${activeTab === 'plan' ? 'btn-primary' : 'btn-secondary'}`}
            style={{ minWidth: 100 }}
          >
            Study Plan
          </button>
          <button 
            onClick={() => setActiveTab('flashcards')} 
            className={`btn ${activeTab === 'flashcards' ? 'btn-primary' : 'btn-secondary'}`}
            style={{ minWidth: 100 }}
          >
            Flashcards
          </button>
        </div>
      </div>

      {/* ANALYSIS TAB */}
      {activeTab === 'analysis' && (
        <div className="grid-2">
          {/* Weak Topics */}
          <div className="card">
            <h3 style={{ fontSize: 18, fontWeight: 600, marginBottom: 'var(--space-6)', display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
              <TrendingDown size={20} style={{ color: 'var(--error)' }} />
              Weak Topic Detection
            </h3>
            {analysis?.mistakesByTopic && Object.keys(analysis.mistakesByTopic).length > 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-5)' }}>
                {Object.entries(analysis.mistakesByTopic).map(([topic, count]: any) => (
                  <div key={topic}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14, fontWeight: 600, marginBottom: 'var(--space-2)' }}>
                      <span>{topic}</span>
                      <span style={{ color: 'var(--error)' }}>{count} mistakes</span>
                    </div>
                    <div style={{ height: 8, width: '100%', background: 'var(--bg-surface-3)', borderRadius: 'var(--radius-full)', overflow: 'hidden' }}>
                      <div style={{ height: '100%', background: 'var(--error)', width: `${Math.min((count/10)*100, 100)}%`, borderRadius: 'var(--radius-full)' }}></div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p style={{ color: 'var(--text-tertiary)', textAlign: 'center', padding: 'var(--space-8) 0', fontSize: 14 }}>
                Take more quizzes to generate weakness data!
              </p>
            )}
          </div>

          {/* AI Performance Analysis */}
          <div className="card" style={{ display: 'flex', flexDirection: 'column', border: '1px solid var(--accent)', background: 'var(--bg-surface-2)' }}>
            <h3 style={{ fontSize: 18, fontWeight: 600, marginBottom: 'var(--space-6)', display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
              <Brain size={20} style={{ color: 'var(--accent)' }} />
              Gemini Analysis
            </h3>
            <div style={{ flex: 1, color: 'var(--text-secondary)', lineHeight: 1.6, marginBottom: 'var(--space-6)', fontSize: 14 }}>
              {analysis ? analysis.analysis : 'Loading AI analysis...'}
            </div>
            <button 
              onClick={handleGeneratePlan}
              disabled={isGeneratingPlan}
              className="btn btn-primary"
              style={{ width: '100%', padding: 'var(--space-4)', fontSize: 16 }}
            >
              {isGeneratingPlan ? 'Generating 7-Day Plan...' : 'Generate Personalized Study Plan'}
            </button>
          </div>
        </div>
      )}

      {/* STUDY PLAN TAB */}
      {activeTab === 'plan' && (
        <div>
          {!studyPlan ? (
            <div className="card" style={{ textAlign: 'center', padding: 'var(--space-12) var(--space-8)' }}>
              <BookOpen size={48} style={{ color: 'var(--text-tertiary)', margin: '0 auto var(--space-4)' }} />
              <h3 style={{ fontSize: 20, fontWeight: 600, marginBottom: 'var(--space-3)' }}>No Active Study Plan</h3>
              <p style={{ color: 'var(--text-secondary)', marginBottom: 'var(--space-6)', fontSize: 14 }}>Generate a plan from the Analysis tab.</p>
              <button onClick={() => setActiveTab('analysis')} className="btn btn-primary">Go to Analysis</button>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
              <h2 style={{ fontSize: 24, fontWeight: 600 }}>Your 7-Day AI Study Timeline</h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
                {studyPlan.content.map((day: any, i: number) => (
                  <div key={i} className="card" style={{ display: 'flex', gap: 'var(--space-6)' }}>
                    <div style={{ 
                      background: 'var(--accent-light)', color: 'var(--accent)', 
                      width: 64, height: 64, borderRadius: 'var(--radius-md)', 
                      display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', 
                      flexShrink: 0 
                    }}>
                      <span style={{ fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em' }}>Day</span>
                      <span style={{ fontSize: 24, fontWeight: 800 }}>{day.day}</span>
                    </div>
                    <div>
                      <h4 style={{ fontSize: 18, fontWeight: 600, marginBottom: 'var(--space-3)', color: 'var(--text-primary)' }}>{day.topic}</h4>
                      <ul style={{ listStyle: 'disc', listStylePosition: 'inside', color: 'var(--text-secondary)', display: 'flex', flexDirection: 'column', gap: 'var(--space-2)', fontSize: 14 }}>
                        {day.activities.map((act: string, j: number) => (
                          <li key={j}>{act}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* FLASHCARDS TAB */}
      {activeTab === 'flashcards' && (
        <div>
          {activeFlashcards.length === 0 ? (
            <div className="card" style={{ textAlign: 'center', padding: 'var(--space-12) var(--space-8)' }}>
              <Layers size={48} style={{ color: 'var(--text-tertiary)', margin: '0 auto var(--space-4)' }} />
              <h3 style={{ fontSize: 24, fontWeight: 600, marginBottom: 'var(--space-8)' }}>Generate AI Flashcards</h3>
              <div style={{ maxWidth: 450, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
                {topics.map(t => (
                  <button 
                    key={t.id}
                    onClick={() => handleGenerateFlashcards(t.id)}
                    disabled={isGeneratingFlashcards}
                    className="btn btn-secondary"
                    style={{ padding: 'var(--space-4)', width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center', textAlign: 'left', fontSize: 16 }}
                  >
                    <span style={{ fontWeight: 500 }}>{t.name}</span>
                    <span style={{ color: 'var(--text-tertiary)' }}>&rarr;</span>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              <div style={{ marginBottom: 'var(--space-6)', display: 'flex', justifyContent: 'space-between', width: '100%', maxWidth: 700, alignItems: 'center' }}>
                <span style={{ fontWeight: 600, color: 'var(--text-secondary)', fontSize: 14 }}>
                  Card {flashcardIndex + 1} of {activeFlashcards.length}
                </span>
                <button onClick={() => setActiveFlashcards([])} className="btn btn-secondary btn-sm">
                  Choose Topic
                </button>
              </div>
              
              {/* Flip Card UI */}
              <div 
                style={{ width: '100%', maxWidth: 700, height: 400, position: 'relative', perspective: 1000, cursor: 'pointer' }} 
                onClick={() => setIsFlipped(!isFlipped)}
              >
                <div 
                  style={{ 
                    width: '100%', height: '100%', position: 'relative', 
                    transformStyle: 'preserve-3d', transition: 'transform 0.5s ease',
                    transform: isFlipped ? 'rotateY(180deg)' : 'rotateY(0deg)'
                  }}
                >
                  {/* Front */}
                  <div style={{ 
                    position: 'absolute', inset: 0, backfaceVisibility: 'hidden', 
                    background: 'var(--accent)', borderRadius: 'var(--radius-xl)', 
                    padding: 'var(--space-12)', display: 'flex', alignItems: 'center', justifyContent: 'center', 
                    textAlign: 'center', boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)' 
                  }}>
                    <h2 style={{ fontSize: 36, fontWeight: 800, lineHeight: 1.2, color: '#fff' }}>
                      {activeFlashcards[flashcardIndex].front}
                    </h2>
                    <div style={{ position: 'absolute', bottom: 'var(--space-6)', color: 'rgba(255,255,255,0.7)', fontSize: 12, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase' }}>
                      Click to flip
                    </div>
                  </div>
                  
                  {/* Back */}
                  <div style={{ 
                    position: 'absolute', inset: 0, backfaceVisibility: 'hidden', 
                    background: 'var(--bg-surface-1)', color: 'var(--text-primary)', 
                    borderRadius: 'var(--radius-xl)', padding: 'var(--space-12)', 
                    display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', 
                    boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)', border: '1px solid var(--border-default)',
                    transform: 'rotateY(180deg)' 
                  }}>
                    <p style={{ fontSize: 24, fontWeight: 500, lineHeight: 1.6 }}>
                      {activeFlashcards[flashcardIndex].back}
                    </p>
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', gap: 'var(--space-4)', marginTop: 'var(--space-8)' }}>
                <button 
                  onClick={() => { setFlashcardIndex(prev => Math.max(0, prev - 1)); setIsFlipped(false); }}
                  disabled={flashcardIndex === 0}
                  className="btn btn-secondary"
                  style={{ padding: 'var(--space-4) var(--space-8)', opacity: flashcardIndex === 0 ? 0.3 : 1 }}
                >
                  &larr; Previous
                </button>
                <button 
                  onClick={() => { setFlashcardIndex(prev => Math.min(activeFlashcards.length - 1, prev + 1)); setIsFlipped(false); }}
                  disabled={flashcardIndex === activeFlashcards.length - 1}
                  className="btn btn-primary"
                  style={{ padding: 'var(--space-4) var(--space-8)', opacity: flashcardIndex === activeFlashcards.length - 1 ? 0.3 : 1 }}
                >
                  Next &rarr;
                </button>
              </div>
            </div>
          )}
        </div>
      )}

    </div>
  );
}
