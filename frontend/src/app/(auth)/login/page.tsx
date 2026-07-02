'use client';

import Link from 'next/link';
import { useState } from 'react';
import { fetchApi } from '../../../lib/api';
import { useAuth } from '../../../context/AuthContext';
import RedirectIfAuthenticated from '@/components/auth/RedirectIfAuthenticated';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    
    try {
      const data = await fetchApi('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password })
      });
      
      login(data.access_token, data.user);
    } catch (err: any) {
      let message = typeof err === 'string'
        ? err
        : typeof err?.message === 'string'
          ? err.message
          : JSON.stringify(err, null, 2);
      if (message === '[object Object]') {
        message = 'Invalid credentials or network error';
      }
      setError(message || 'Failed to login');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 'calc(100vh - var(--nav-height))', padding: 'var(--space-8) var(--space-4)' }}>
      <RedirectIfAuthenticated />
      <div className="card" style={{ width: '100%', maxWidth: 400, padding: 'var(--space-8)' }}>
        <h1 style={{ textAlign: 'center', marginBottom: 'var(--space-6)', fontSize: 24, fontWeight: 600 }}>Welcome Back</h1>
        
        {error && (
          <div style={{ color: 'var(--error)', marginBottom: 'var(--space-4)', textAlign: 'center', background: 'rgba(239, 68, 68, 0.1)', padding: 'var(--space-3)', borderRadius: 'var(--radius-sm)', fontSize: 14 }}>
            {error}
          </div>
        )}
        
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-5)' }}>
          <div className="input-group">
            <label htmlFor="email" style={{ fontSize: 14, fontWeight: 500, color: 'var(--text-secondary)' }}>Email Address</label>
            <input type="email" id="email" className="input-field" placeholder="you@example.com" required value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          <div className="input-group">
            <label htmlFor="password" style={{ fontSize: 14, fontWeight: 500, color: 'var(--text-secondary)' }}>Password</label>
            <input type="password" id="password" className="input-field" placeholder="••••••••" required value={password} onChange={(e) => setPassword(e.target.value)} />
          </div>
          <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: 'var(--space-2)' }} disabled={loading}>
            {loading ? 'Signing In...' : 'Sign In'}
          </button>
        </form>
        <p style={{ textAlign: 'center', marginTop: 'var(--space-6)', fontSize: 14, color: 'var(--text-secondary)' }}>
          Don't have an account? <Link href="/register" style={{ color: 'var(--accent)', fontWeight: 500, textDecoration: 'none' }}>Sign up</Link>
        </p>
      </div>
    </div>
  );
}
