'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { leaderboardAPI } from '@/lib/api';
import Navbar from '@/components/layout/Navbar';
import { useAuth } from '@/context/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';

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
  
  // Fetch Function
  const fetchLeaderboard = useCallback(async (pageNum: number, isPolling = false) => {
    if (!isPolling) setIsLoading(true);
    setError(null);
    try {
      // Clean undefined search
      const params: any = { period, scope, page: pageNum, limit: 20 };
      if (search) params.search = search;
      
      const res = await leaderboardAPI.getAdvancedLeaderboard(params);
      
      if (pageNum === 1) {
        setData(res.data);
      } else {
        // Only append if it's not a polling refresh of page 1
        setData(prev => {
          // simple dedup by userId (not perfect for ranks shifting rapidly, but fine for infinite scroll)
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

  // Initial load and filter change
  useEffect(() => {
    if (!authLoading && isAuthenticated) {
      setPage(1);
      fetchLeaderboard(1);
    }
  }, [period, scope, search, isAuthenticated, authLoading, fetchLeaderboard]);

  // Infinite Scroll Intersection Observer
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

  // Realtime Polling (Every 15s, refresh the current data up to the current page to get updated scores)
  useEffect(() => {
    if (!isAuthenticated) return;
    const interval = setInterval(() => {
      // Just re-fetch page 1 quietly for real-time vibe at the top of the board
      // Full realtime infinite scroll sync is complex, so we update the top.
      if (page === 1 && !search) {
        fetchLeaderboard(1, true);
      }
    }, 15000);
    return () => clearInterval(interval);
  }, [isAuthenticated, page, search, fetchLeaderboard]);

  if (authLoading) return null;

  return (
    <div className="min-h-screen bg-[var(--bg-primary)] text-white font-sans flex flex-col">
      <Navbar />
      
      <main className="flex-1 max-w-6xl mx-auto w-full px-6 pt-24 pb-12 flex flex-col md:flex-row gap-8">
        
        {/* Left Sidebar: Filters */}
        <div className="w-full md:w-64 shrink-0 space-y-8">
          <div>
            <h1 className="text-3xl font-black tracking-tight mb-2">Leaderboard</h1>
            <p className="text-white/50 text-sm">Realtime global rankings.</p>
          </div>
          
          <div className="space-y-4">
            <input 
              type="text" 
              placeholder="Search user..."
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <h3 className="text-xs font-bold text-white/50 uppercase tracking-widest mb-3">Time Period</h3>
            {['ALL_TIME', 'WEEKLY', 'MONTHLY'].map(p => (
              <button 
                key={p}
                onClick={() => setPeriod(p)}
                className={`w-full text-left px-4 py-3 rounded-xl text-sm font-bold transition-colors ${period === p ? 'bg-blue-600' : 'bg-white/5 hover:bg-white/10'}`}
              >
                {p.replace('_', ' ')}
              </button>
            ))}
          </div>

          <div className="space-y-2">
            <h3 className="text-xs font-bold text-white/50 uppercase tracking-widest mb-3">Scope Filter</h3>
            {[
              { id: 'GLOBAL', label: '🌍 Global' },
              { id: 'FRIENDS', label: '👥 Friends' },
              { id: 'COUNTRY', label: '🏳️ Country' },
              { id: 'STATE', label: '📍 State' },
              { id: 'COLLEGE', label: '🎓 College' }
            ].map(s => (
              <button 
                key={s.id}
                onClick={() => setScope(s.id)}
                className={`w-full text-left px-4 py-3 rounded-xl text-sm font-bold transition-colors ${scope === s.id ? 'bg-purple-600' : 'bg-white/5 hover:bg-white/10'}`}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>

        {/* Right Content: Rankings */}
        <div className="flex-1 bg-black/20 border border-white/10 rounded-3xl p-6 md:p-8 flex flex-col relative overflow-hidden">
          
          {error ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center">
              <div className="text-4xl mb-4">⚠️</div>
              <h2 className="text-xl font-bold mb-2">Filter Unavailable</h2>
              <p className="text-white/50">{error}</p>
            </div>
          ) : (
            <>
              {/* Header Row */}
              <div className="flex text-xs font-bold text-white/50 uppercase tracking-widest px-6 pb-4 border-b border-white/10 mb-4">
                <div className="w-16">Rank</div>
                <div className="flex-1">User</div>
                <div className="w-24 text-right">Level</div>
                <div className="w-24 text-right">Score</div>
              </div>

              {/* Data Rows */}
              <div className="flex-1 overflow-y-auto space-y-2 pb-12">
                <AnimatePresence>
                  {data.map((item, index) => (
                    <motion.div 
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: (index % 20) * 0.05 }}
                      key={`${item.userId}-${period}-${scope}`}
                      className={`flex items-center px-6 py-4 rounded-2xl border transition-colors ${
                        item.userId === user?.id 
                          ? 'bg-gradient-to-r from-blue-900/40 to-purple-900/40 border-blue-500/30' 
                          : 'bg-white/5 border-white/5 hover:bg-white/10'
                      }`}
                    >
                      <div className="w-16 font-black text-xl text-white/70">
                        #{index + 1}
                      </div>
                      
                      <div className="flex-1 flex items-center gap-4">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center font-black">
                          {item.user.firstName[0]}
                        </div>
                        <div>
                          <div className="font-bold flex items-center gap-2">
                            {item.user.firstName} {item.user.lastName}
                            {item.userId === user?.id && <span className="text-[10px] bg-blue-500 text-white px-2 py-0.5 rounded-full uppercase tracking-widest">You</span>}
                          </div>
                          {scope !== 'GLOBAL' && (
                            <div className="text-xs text-white/50">
                              {scope === 'COUNTRY' ? item.country : scope === 'STATE' ? item.state : scope === 'COLLEGE' ? item.college : ''}
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="w-24 text-right font-mono text-sm text-yellow-400">
                        Lvl {item.level || 1}
                      </div>
                      <div className="w-24 text-right font-black text-lg">
                        {item.score}
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
                
                {isLoading && (
                  <div className="text-center py-8 text-white/50 animate-pulse font-bold">
                    Loading Data...
                  </div>
                )}
                
                {!isLoading && data.length === 0 && (
                  <div className="text-center py-12 text-white/50">
                    No records found for this filter.
                  </div>
                )}

                <div ref={loaderRef} className="h-10" />
              </div>
            </>
          )}

        </div>

      </main>
    </div>
  );
}
