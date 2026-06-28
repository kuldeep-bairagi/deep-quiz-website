'use client';

import Link from 'next/link';
import { useAuth } from '../context/AuthContext';
import { usePathname } from 'next/navigation';
import { useState, useEffect } from 'react';
import { userAPI } from '@/lib/api';

export default function Header() {
  const { isAuthenticated, logout, user } = useAuth();
  const pathname = usePathname();
  const [stats, setStats] = useState<any>(null);

  useEffect(() => {
    if (isAuthenticated && user) {
      userAPI.getDashboard(user.id).then(res => {
        setStats(res);
      }).catch(console.error);
    }
  }, [isAuthenticated, user]);

  return (
    <header className="header">
      <div className="container header-container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <Link href="/" className="logo">
          <span className="text-gradient">Deep</span> Quiz
        </Link>
        <nav className="nav-links" style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
          {isAuthenticated ? (
            <>
              {/* Main Links */}
              <Link href="/dashboard" className="nav-link" style={{ color: pathname === '/dashboard' ? 'var(--foreground)' : 'var(--text-muted)' }}>Dashboard</Link>
              <Link href="/leaderboard" className="nav-link" style={{ color: pathname === '/leaderboard' ? 'var(--foreground)' : 'var(--text-muted)' }}>Leaderboard</Link>
              <Link href="/study" className="nav-link" style={{ color: pathname === '/study' ? '#c084fc' : 'var(--text-muted)' }}>Study Hub</Link>
              <Link href="/tutor" className="nav-link" style={{ color: pathname === '/tutor' ? '#60a5fa' : 'var(--text-muted)' }}>AI Tutor</Link>
              <Link href="/rewards" className="nav-link" style={{ color: pathname === '/rewards' ? 'var(--foreground)' : 'var(--text-muted)' }}>Rewards</Link>
              <Link href="/community" className="nav-link" style={{ color: pathname === '/community' ? 'var(--foreground)' : 'var(--text-muted)' }}>Community</Link>
              
              {user?.role === 'ADMIN' && (
                <Link href="/admin" className="nav-link" style={{ color: '#ef4444', fontWeight: 'bold' }}>Admin</Link>
              )}

              {/* Stats & Profile */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginLeft: '1rem', paddingLeft: '1rem', borderLeft: '1px solid rgba(255,255,255,0.1)' }}>
                <Link href="/rewards" title="Your Coins" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'rgba(255,255,255,0.05)', padding: '0.25rem 0.75rem', borderRadius: '99px', border: '1px solid rgba(255,255,255,0.1)' }}>
                  <span style={{ fontSize: '1rem' }}>🪙</span>
                  <span style={{ fontWeight: 'bold', fontSize: '0.875rem' }}>{stats?.coins || 0}</span>
                </Link>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', fontSize: '0.75rem' }}>
                  <span style={{ color: 'var(--text-muted)', fontWeight: 'bold' }}>Level {stats?.level || 1}</span>
                  <div style={{ width: '50px', height: '4px', background: 'rgba(0,0,0,0.5)', borderRadius: '2px', overflow: 'hidden', marginTop: '2px' }}>
                    <div style={{ width: `${Math.min(((stats?.xp || 0) % 100), 100)}%`, height: '100%', background: 'var(--primary)' }}></div>
                  </div>
                </div>
                <span className="nav-link" style={{ fontWeight: 'bold', color: 'var(--foreground)' }}>{user?.firstName}</span>
                <button onClick={logout} className="btn btn-secondary" style={{ padding: '0.4rem 1rem', fontSize: '0.875rem' }}>Logout</button>
              </div>
            </>
          ) : (
            <>
              <Link href="/login" className="nav-link">Login</Link>
              <Link href="/register" className="btn btn-primary">Sign Up</Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
