'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '@/context/AuthContext';
import { userAPI, quizAPI } from '@/lib/api';
import Navbar from '@/components/layout/Navbar';

export default function AdvancedDashboardPage() {
  const { user, isAuthenticated, isLoading: isAuthLoading } = useAuth();
  const router = useRouter();
  
  const [activeTab, setActiveTab] = useState<'overview' | 'progress' | 'library' | 'settings'>('overview');
  const [data, setData] = useState<any>(null);
  const [topics, setTopics] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  
  const [isGenerating, setIsGenerating] = useState(false);
  const [newTopicName, setNewTopicName] = useState('');

  useEffect(() => {
    if (!isAuthLoading && !isAuthenticated) {
      router.push('/login');
    }
  }, [isAuthenticated, isAuthLoading, router]);

  useEffect(() => {
    if (user && isAuthenticated) {
      Promise.all([
        userAPI.getDashboard(user.id),
        quizAPI.getTopics()
      ])
      .then(([dashboardRes, topicsRes]) => {
        setData(dashboardRes);
        setTopics(topicsRes);
        setIsLoading(false);
      })
      .catch(err => {
        console.error('Failed to fetch dashboard data', err);
        setIsLoading(false);
      });
    }
  }, [user, isAuthenticated]);

  const handleGenerateQuiz = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTopicName.trim()) return;
    
    setIsGenerating(true);
    try {
      const res = await quizAPI.generate({ topicName: newTopicName, questionCount: 5, difficulty: 3 });
      router.push(`/quiz/${res.topicId || topics[0]?.id}`); 
    } catch (err: any) {
      if (err.message?.includes('limit reached')) {
        alert(err.message);
      } else {
        alert("Failed to generate quiz. " + err.message);
      }
    } finally {
      setIsGenerating(false);
    }
  };

  const handleUpgrade = () => {
    window.location.href = '/pricing';
  };

  if (isAuthLoading || isLoading || !data) {
    return <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Navbar/>Loading Dashboard...</div>;
  }

  return (
    <div className="dashboard-layout">
      <Navbar />
      
      <div className="dashboard-container">
        
        {/* Sidebar Navigation */}
        <motion.aside 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="sidebar"
        >
          <div className="glass-panel">
            <div style={{ marginBottom: '2rem' }}>
              <h2 style={{ fontSize: '1.25rem', marginBottom: '0.5rem' }}>{user?.firstName} {user?.lastName}</h2>
              <span style={{ 
                display: 'inline-block', padding: '0.25rem 0.75rem', borderRadius: 'var(--radius-sm)', fontSize: '0.75rem', fontWeight: 'bold',
                backgroundColor: data.subscription === 'PRO' ? '#f59e0b' : 'rgba(255,255,255,0.1)',
                color: data.subscription === 'PRO' ? '#000' : 'var(--text-muted)'
              }}>
                {data.subscription} PLAN
              </span>
            </div>

            <nav className="sidebar-nav">
              {[
                { id: 'overview', label: 'Overview', icon: '🏠' },
                { id: 'progress', label: 'My Progress', icon: '📈' },
                { id: 'library', label: 'Library', icon: '📚' },
                { id: 'settings', label: 'Settings', icon: '⚙️' },
              ].map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`sidebar-link ${activeTab === tab.id ? 'active' : ''}`}
                >
                  <span style={{ fontSize: '1.25rem' }}>{tab.icon}</span>
                  {tab.label}
                </button>
              ))}
            </nav>

            {data.subscription !== 'PRO' && (
              <div style={{ marginTop: '2rem', paddingTop: '1.5rem', borderTop: '1px solid var(--surface-border)' }}>
                <button onClick={handleUpgrade} className="btn" style={{
                  width: '100%', background: 'linear-gradient(135deg, #fbbf24, #d97706)',
                  color: '#000', boxShadow: '0 4px 14px rgba(217, 119, 6, 0.4)'
                }}>
                  Upgrade to Pro
                </button>
              </div>
            )}
          </div>
        </motion.aside>

        {/* Main Content Area */}
        <main className="dashboard-main">
          <AnimatePresence mode="wait">
            
            {/* TAB: OVERVIEW */}
            {activeTab === 'overview' && (
              <motion.div 
                key="overview"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}
              >
                <div className="grid-3">
                  <div className="stat-card">
                    <p className="stat-label">Total Score</p>
                    <h2 className="stat-value text-gradient">{data.totalScore}</h2>
                  </div>
                  <div className="stat-card">
                    <p className="stat-label">Quizzes Taken</p>
                    <h2 className="stat-value text-gradient-secondary">{data.quizzesTaken}</h2>
                  </div>
                  <div className="stat-card">
                    <p className="stat-label">Avg Score</p>
                    <h2 className="stat-value" style={{ color: '#34d399' }}>{data.averageScore}%</h2>
                  </div>
                </div>

                <div className="glass-card" style={{ background: 'linear-gradient(to bottom right, var(--primary-light), transparent)' }}>
                  <div style={{ position: 'absolute', top: 0, right: 0, padding: '1rem', opacity: 0.1, fontSize: '6rem', userSelect: 'none' }}>✨</div>
                  <h3 style={{ fontSize: '1.75rem', marginBottom: '1rem' }}>Daily Challenge</h3>
                  <p style={{ marginBottom: '2rem', color: 'var(--text-muted)', maxWidth: '400px', lineHeight: 1.6 }}>Solve today's global challenge and earn double points. The topic is Advanced Mathematics.</p>
                  <button className="btn btn-secondary">Start Challenge</button>
                </div>

                <div className="glass-panel">
                  <h3 style={{ fontSize: '1.75rem', marginBottom: '1rem' }}>Generate AI Quiz</h3>
                  <p style={{ color: 'var(--text-muted)', marginBottom: '2rem' }}>Create a custom quiz instantly using our advanced AI engine.</p>
                  <form onSubmit={handleGenerateQuiz} style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                    <input 
                      type="text" 
                      value={newTopicName}
                      onChange={(e) => setNewTopicName(e.target.value)}
                      placeholder="Enter a topic (e.g. World War II, Python Basics)"
                      className="input-field"
                      style={{ flex: '1 1 300px' }}
                    />
                    <button type="submit" disabled={isGenerating || !newTopicName} className="btn btn-primary" style={{ flex: '0 1 auto' }}>
                      {isGenerating ? 'Generating...' : 'Create Quiz'}
                    </button>
                  </form>
                </div>
              </motion.div>
            )}

            {/* TAB: PROGRESS */}
            {activeTab === 'progress' && (
              <motion.div 
                key="progress"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}
              >
                <div className="glass-panel">
                  <h3 style={{ fontSize: '1.75rem', marginBottom: '2rem' }}>🏆 Your Badges</h3>
                  {data.achievements.length === 0 ? (
                    <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '3rem', border: '1px dashed var(--surface-border)', borderRadius: 'var(--radius-md)' }}>No badges yet. Start learning!</p>
                  ) : (
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1.5rem' }}>
                      {data.achievements.map((badge: any, i: number) => (
                        <div key={i} className="glass-card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '1.5rem', textAlign: 'center', width: '140px' }}>
                          <span style={{ fontSize: '3rem', marginBottom: '1rem' }}>{badge.iconUrl}</span>
                          <span style={{ fontSize: '0.875rem', fontWeight: '600' }}>{badge.name.replace('_', ' ')}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
                
                <div className="glass-panel">
                  <h3 style={{ fontSize: '1.75rem', marginBottom: '2rem' }}>🎓 Certificates</h3>
                  <div className="grid-2">
                    {data.history.filter((h: any) => h.score >= 80).map((h: any, i: number) => (
                      <div key={i} className="glass-card" style={{ padding: '1.5rem', background: 'linear-gradient(to bottom right, rgba(234, 179, 8, 0.1), transparent)', border: '1px solid rgba(234, 179, 8, 0.3)', display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
                        <div style={{ fontSize: '3rem' }}>📜</div>
                        <div>
                          <h4 style={{ fontWeight: 'bold', color: '#eab308', margin: 0, marginBottom: '0.25rem', fontSize: '1.1rem' }}>Certificate of Mastery</h4>
                          <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', margin: 0 }}>{h.topic.name} ({h.score}%)</p>
                        </div>
                      </div>
                    ))}
                    {data.history.filter((h: any) => h.score >= 80).length === 0 && (
                      <p style={{ color: 'var(--text-muted)' }}>Score 80% or higher on any quiz to earn a certificate.</p>
                    )}
                  </div>
                </div>
              </motion.div>
            )}

            {/* TAB: LIBRARY */}
            {activeTab === 'library' && (
              <motion.div 
                key="library"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}
              >
                <div className="glass-panel">
                  <h3 style={{ fontSize: '1.75rem', marginBottom: '2rem' }}>Quiz History</h3>
                  {data.history.length === 0 ? (
                    <p style={{ color: 'var(--text-muted)' }}>No quizzes taken yet.</p>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                      {data.history.map((session: any, i: number) => (
                        <div key={i} className="glass-card" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '1.25rem 1.5rem' }}>
                          <div>
                            <h4 style={{ fontWeight: 'bold', margin: 0, marginBottom: '0.25rem', fontSize: '1.1rem' }}>{session.topic.name}</h4>
                            <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', margin: 0 }}>{new Date(session.completedAt).toLocaleDateString()}</p>
                          </div>
                          <div style={{ fontWeight: '900', fontSize: '1.5rem', color: session.score >= 80 ? '#4ade80' : session.score >= 50 ? '#facc15' : '#f87171' }}>
                            {session.score}%
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="glass-panel">
                  <h3 style={{ fontSize: '1.75rem', marginBottom: '2rem' }}>Bookmarks</h3>
                  {data.bookmarks.length === 0 ? (
                    <p style={{ color: 'var(--text-muted)' }}>No saved questions.</p>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                      {data.bookmarks.map((bm: any, i: number) => (
                        <div key={i} className="glass-card" style={{ padding: '1.5rem', border: '1px solid var(--primary-light)' }}>
                          <span style={{ fontSize: '0.75rem', color: 'var(--primary)', fontWeight: 'bold', marginBottom: '0.75rem', display: 'block', textTransform: 'uppercase', letterSpacing: '1px' }}>{bm.question.topic.name}</span>
                          <p style={{ margin: 0, lineHeight: '1.6' }}>{bm.question.content}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </motion.div>
            )}

            {/* TAB: SETTINGS */}
            {activeTab === 'settings' && (
              <motion.div 
                key="settings"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}
              >
                <div className="glass-panel">
                  <h3 style={{ fontSize: '1.75rem', marginBottom: '2rem' }}>Profile Settings</h3>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', maxWidth: '400px' }}>
                    <div className="input-group">
                      <label style={{ fontSize: '0.875rem', fontWeight: '500', color: 'var(--text-muted)' }}>Email Address</label>
                      <input type="text" disabled value={user?.email} className="input-field" style={{ opacity: 0.5 }} />
                    </div>
                    <div className="input-group">
                      <label style={{ fontSize: '0.875rem', fontWeight: '500', color: 'var(--text-muted)' }}>First Name</label>
                      <input type="text" defaultValue={user?.firstName} className="input-field" />
                    </div>
                    <div className="input-group">
                      <label style={{ fontSize: '0.875rem', fontWeight: '500', color: 'var(--text-muted)' }}>Last Name</label>
                      <input type="text" defaultValue={user?.lastName} className="input-field" />
                    </div>
                    <button className="btn btn-primary" style={{ marginTop: '1rem' }}>Save Profile</button>
                  </div>
                </div>
                
                <div className="glass-panel">
                  <h3 style={{ fontSize: '1.75rem', marginBottom: '2rem' }}>Preferences</h3>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid var(--surface-border)', paddingBottom: '1.5rem' }}>
                      <div>
                        <h4 style={{ fontWeight: 'bold', margin: 0, marginBottom: '0.25rem', fontSize: '1.1rem' }}>Email Notifications</h4>
                        <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', margin: 0 }}>Receive weekly progress reports.</p>
                      </div>
                      <input type="checkbox" defaultChecked={data.settings?.emailNotifications} style={{ width: '1.5rem', height: '1.5rem', cursor: 'pointer', accentColor: 'var(--primary)' }} />
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <div>
                        <h4 style={{ fontWeight: 'bold', margin: 0, marginBottom: '0.25rem', fontSize: '1.1rem' }}>Dark Mode</h4>
                        <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', margin: 0 }}>Experience the dark aesthetic.</p>
                      </div>
                      <input type="checkbox" defaultChecked={data.settings?.theme === 'dark'} style={{ width: '1.5rem', height: '1.5rem', cursor: 'pointer', accentColor: 'var(--primary)' }} />
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}
