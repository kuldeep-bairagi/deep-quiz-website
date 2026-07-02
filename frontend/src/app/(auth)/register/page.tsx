'use client';

import Link from 'next/link';
import { useState } from 'react';
import { fetchApi } from '../../../lib/api';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import RedirectIfAuthenticated from '@/components/auth/RedirectIfAuthenticated';

export default function RegisterPage() {
  const [formData, setFormData] = useState({ firstName: '', lastName: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.id]: e.target.value });
  };

  const { login } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    
    try {
      const data = await fetchApi('/auth/register', {
        method: 'POST',
        body: JSON.stringify(formData)
      });
      
      // The backend now returns { access_token, user } on register
      if (data.access_token && data.user) {
        login(data.access_token, data.user);
      } else {
        // Fallback just in case
        router.push('/login?registered=true');
      }
    } catch (err: any) {
      setError(err.message || 'Failed to register');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 'calc(100vh - var(--nav-height))', padding: 'var(--space-8) var(--space-4)' }}>
      <RedirectIfAuthenticated />
      <div className="card" style={{ width: '100%', maxWidth: 450, padding: 'var(--space-8)' }}>
        <h1 style={{ textAlign: 'center', marginBottom: 'var(--space-6)', fontSize: 24, fontWeight: 600 }}>Create Account</h1>
        
        {error && (
          <div style={{ color: 'var(--error)', marginBottom: 'var(--space-4)', textAlign: 'center', background: 'rgba(239, 68, 68, 0.1)', padding: 'var(--space-3)', borderRadius: 'var(--radius-sm)', fontSize: 14 }}>
            {error}
          </div>
        )}
        
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-5)' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-4)' }}>
            <div className="input-group" style={{ marginBottom: 0 }}>
              <label htmlFor="firstName" style={{ fontSize: 14, fontWeight: 500, color: 'var(--text-secondary)' }}>First Name</label>
              <input type="text" id="firstName" className="input-field" placeholder="John" required value={formData.firstName} onChange={handleChange} />
            </div>
            <div className="input-group" style={{ marginBottom: 0 }}>
              <label htmlFor="lastName" style={{ fontSize: 14, fontWeight: 500, color: 'var(--text-secondary)' }}>Last Name</label>
              <input type="text" id="lastName" className="input-field" placeholder="Doe" required value={formData.lastName} onChange={handleChange} />
            </div>
          </div>
          <div className="input-group">
            <label htmlFor="email" style={{ fontSize: 14, fontWeight: 500, color: 'var(--text-secondary)' }}>Email Address</label>
            <input type="email" id="email" className="input-field" placeholder="you@example.com" required value={formData.email} onChange={handleChange} />
          </div>
          <div className="input-group">
            <label htmlFor="password" style={{ fontSize: 14, fontWeight: 500, color: 'var(--text-secondary)' }}>Password</label>
            <input type="password" id="password" className="input-field" placeholder="••••••••" required minLength={6} value={formData.password} onChange={handleChange} />
          </div>
          <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: 'var(--space-2)' }} disabled={loading}>
            {loading ? 'Creating Account...' : 'Sign Up'}
          </button>
        </form>
        <p style={{ textAlign: 'center', marginTop: 'var(--space-6)', fontSize: 14, color: 'var(--text-secondary)' }}>
          Already have an account? <Link href="/login" style={{ color: 'var(--accent)', fontWeight: 500, textDecoration: 'none' }}>Sign in</Link>
        </p>
      </div>
    </div>
  );
}
