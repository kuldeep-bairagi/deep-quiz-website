'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { leaderboardAPI } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import Link from 'next/link';
import { Trophy, Search, Globe, Users, MapPin, GraduationCap, Map } from 'lucide-react';

export default function LeaderboardPage() {
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();
  
  const [period, setPeriod] = useState('ALL_TIME');
  const [scope, setScope] = useState('GLOBAL');
  const [search, setSearch] = useState('');
  
  const [data, setData] = useState<any[]>([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loaderRef = useRef(null);
  
  const fetchLeaderboard = useCallback(async (pageNum: number, isPolling = false) => {
    if (!isPolling) setIsLoading(true);
    setError(null);
    try {
      const params: any = { period, scope, page: pageNum, limit: 20 };
      if (search) params.search = search;
      
      const res = await leaderboardAPI.getAdvancedLeaderboard(params);
      
      if (pageNum === 1) {
        setData(res.data);
      } else {
        setData(prev => {
          const existingIds = new Set(prev.map(item => item.userId));
          const newItems = res.data.filter((item: any) => !existingIds.has(item.userId));
          return [...prev, ...newItems];
        });
      }
      
      if (pageNum >= res.meta.totalPages || res.data.length === 0) {
        setHasMore(false);
      } else {
        setHasMore(true);
      }
    } catch (err: any) {
      if (err.message.includes('Set your')) {
        setError(err.message);
      } else {
        setError('Failed to load leaderboard.');
      }
    } finally {
      if (!isPolling) setIsLoading(false);
    }
  }, [period, scope, search]);

  useEffect(() => {
    if (!authLoading && isAuthenticated) {
      setPage(1);
      fetchLeaderboard(1);
    }
  }, [period, scope, search, isAuthenticated, authLoading, fetchLeaderboard]);

  useEffect(() => {
    const observer = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting && hasMore && !isLoading) {
        setPage(prev => {
          const next = prev + 1;
          fetchLeaderboard(next);
          return next;
        });
      }
    }, { threshold: 1.0 });

    if (loaderRef.current) {
      observer.observe(loaderRef.current);
    }
    return () => observer.disconnect();
  }, [hasMore, isLoading, fetchLeaderboard]);

  useEffect(() => {
    if (!isAuthenticated) return;
    const interval = setInterval(() => {
      if (page === 1 && !search) {
        fetchLeaderboard(1, true);
      }
    }, 15000);
    return () => clearInterval(interval);
  }, [isAuthenticated, page, search, fetchLeaderboard]);

  if (authLoading) return null;

  return (
    <div className="dashboard-layout">
      <div className="dashboard-container">
        
        {/* Left Content: Rankings */}
        <main className="dashboard-main">
          <div className="card" style={{ display: 'flex', flexDirection: 'column', minHeight: 'calc(100vh - var(--nav-height) - var(--space-12))', padding: 0, overflow: 'hidden' }}>
            
            {error ? (
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', padding: 'var(--space-12)' }}>
                <Trophy size={48} style={{ color: 'var(--error)', marginBottom: 'var(--space-4)' }} />
                <h2 style={{ marginBottom: 'var(--space-2)', fontSize: 20, fontWeight: 600 }}>Filter Unavailable</h2>
                <p style={{ color: 'var(--text-secondary)', fontSize: 14 }}>{error}</p>
              </div>
            ) : (
              <>
                {/* Header Row */}
                <div style={{ 
                  display: 'flex', fontSize: 12, fontWeight: 600, color: 'var(--text-tertiary)', 
                  textTransform: 'uppercase', letterSpacing: '0.05em', 
                  padding: 'var(--space-4) var(--space-6)', 
                  borderBottom: '1px solid var(--border-default)',
                  background: 'var(--bg-surface-2)'
                }}>
                  <div style={{ width: 60 }}>Rank</div>
                  <div style={{ flex: 1 }}>User</div>
                  <div style={{ width: 80, textAlign: 'right' }}>Level</div>
                  <div style={{ width: 100, textAlign: 'right' }}>Score</div>
                </div>

                {/* Data Rows */}
                <div style={{ flex: 1, overflowY: 'auto', padding: 'var(--space-4)' }}>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
                    {data.map((item, index) => {
                      const isCurrentUser = item.userId === user?.id;
                      return (
                        <div 
                          key={`${item.userId}-${period}-${scope}`}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            padding: 'var(--space-3) var(--space-4)',
                            borderRadius: 'var(--radius-md)',
                            border: '1px solid',
                            borderColor: isCurrentUser ? 'var(--accent)' : 'var(--border-subtle)',
                            background: isCurrentUser ? 'var(--accent-light)' : 'var(--bg-surface-1)',
                            transition: 'all 0.2s ease'
                          }}
                        >
                          <div style={{ width: 60, fontWeight: 600, fontSize: 16, color: isCurrentUser ? 'var(--accent)' : 'var(--text-secondary)' }}>
                            #{index + 1}
                          </div>
                          
                          <div style={{ flex: 1, display: 'flex', alignItems: 'center', gap: 'var(--space-4)' }}>
                            <div style={{ 
                              width: 36, height: 36, borderRadius: 'var(--radius-full)', 
                              background: isCurrentUser ? 'var(--accent)' : 'var(--bg-surface-3)', 
                              display: 'flex', alignItems: 'center', justifyContent: 'center', 
                              fontWeight: 600, color: isCurrentUser ? '#fff' : 'var(--text-primary)' 
                            }}>
                              {item.user.firstName[0]?.toUpperCase()}
                            </div>
                            <div>
                              <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
                                <Link href={`/profile/${item.userId}`} style={{ fontWeight: 600, fontSize: 14, color: 'var(--text-primary)', textDecoration: 'none' }}>
                                  {item.user.firstName} {item.user.lastName}
                                </Link>
                                {isCurrentUser && (
                                  <span className="badge" style={{ padding: '2px 6px', fontSize: 10 }}>You</span>
                                )}
                              </div>
                              {scope !== 'GLOBAL' && (
                                <div style={{ fontSize: 12, color: 'var(--text-tertiary)', marginTop: 2 }}>
                                  {scope === 'COUNTRY' ? item.country : scope === 'STATE' ? item.state : scope === 'COLLEGE' ? item.college : ''}
                                </div>
                              )}
                            </div>
                          </div>

                          <div style={{ width: 80, textAlign: 'right', fontSize: 13, color: '#f59e0b', fontWeight: 500 }}>
                            Lvl {item.level || 1}
                          </div>
                          <div style={{ width: 100, textAlign: 'right', fontWeight: 600, fontSize: 16, color: 'var(--text-primary)' }}>
                            {item.score.toLocaleString()}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                  
                  {isLoading && (
                    <div style={{ textAlign: 'center', padding: 'var(--space-8)', color: 'var(--text-tertiary)', fontSize: 14 }}>
                      Loading data...
                    </div>
                  )}
                  
                  {!isLoading && data.length === 0 && (
                    <div style={{ textAlign: 'center', padding: 'var(--space-12)', color: 'var(--text-tertiary)', fontSize: 14 }}>
                      No records found for this filter.
                    </div>
                  )}

                  <div ref={loaderRef} style={{ height: 40 }} />
                </div>
              </>
            )}

          </div>
        </main>

        {/* Right Sidebar: Filters */}
        <aside className="sidebar">
          <div className="card" style={{ padding: 'var(--space-6)' }}>
            <div style={{ marginBottom: 'var(--space-6)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', marginBottom: 'var(--space-1)' }}>
                <Trophy size={20} style={{ color: 'var(--accent)' }} />
                <h1 style={{ fontSize: 20, fontWeight: 600 }}>Leaderboard</h1>
              </div>
              <p style={{ color: 'var(--text-tertiary)', fontSize: 13 }}>Realtime global rankings.</p>
            </div>
            
            <div style={{ marginBottom: 'var(--space-6)' }}>
              <div style={{ position: 'relative' }}>
                <Search size={16} style={{ position: 'absolute', left: 'var(--space-3)', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-tertiary)' }} />
                <input 
                  type="text" 
                  placeholder="Search user..."
                  className="input-field"
                  style={{ width: '100%', paddingLeft: 'var(--space-9)' }}
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                />
              </div>
            </div>

            <div style={{ marginBottom: 'var(--space-6)' }}>
              <h3 style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-tertiary)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 'var(--space-3)' }}>Time Period</h3>
              <div className="sidebar-nav">
                {['ALL_TIME', 'WEEKLY', 'MONTHLY'].map(p => (
                  <button 
                    key={p}
                    onClick={() => setPeriod(p)}
                    className={`sidebar-link ${period === p ? 'sidebar-link-active' : ''}`}
                  >
                    {p.replace('_', ' ')}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <h3 style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-tertiary)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 'var(--space-3)' }}>Scope Filter</h3>
              <div className="sidebar-nav">
                {[
                  { id: 'GLOBAL', label: 'Global', icon: Globe },
                  { id: 'FRIENDS', label: 'Friends', icon: Users },
                  { id: 'COUNTRY', label: 'Country', icon: MapPin },
                  { id: 'STATE', label: 'State', icon: Map },
                  { id: 'COLLEGE', label: 'College', icon: GraduationCap }
                ].map(s => (
                  <button 
                    key={s.id}
                    onClick={() => setScope(s.id)}
                    className={`sidebar-link ${scope === s.id ? 'sidebar-link-active' : ''}`}
                  >
                    <s.icon size={16} />
                    {s.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </aside>

      </div>
    </div>
  );
}
