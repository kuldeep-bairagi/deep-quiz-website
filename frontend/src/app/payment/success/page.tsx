'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { CheckCircle2 } from 'lucide-react';

export default function PaymentSuccessPage() {
  const router = useRouter();

  useEffect(() => {
    // Redirect after 3 seconds
    const t = setTimeout(() => {
      router.push('/dashboard');
    }, 3000);
    return () => clearTimeout(t);
  }, [router]);

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 'var(--space-4)' }}>
      <div 
        style={{ 
          background: 'rgba(34, 197, 94, 0.1)', 
          border: '1px solid rgba(34, 197, 94, 0.2)', 
          padding: 'var(--space-10)', 
          borderRadius: 'var(--radius-3xl)', 
          textAlign: 'center',
          maxWidth: 400,
          width: '100%'
        }}
      >
        <CheckCircle2 style={{ color: 'var(--success)', margin: '0 auto var(--space-6) auto' }} size={64} />
        <h1 style={{ fontSize: 24, fontWeight: 900, marginBottom: 'var(--space-2)' }}>Payment Successful!</h1>
        <p style={{ color: 'var(--text-secondary)', marginBottom: 'var(--space-8)' }}>
          Thank you for your purchase. Upgrading your account...
        </p>
        <div style={{ display: 'flex', justifyContent: 'center' }}>
          <div style={{ width: 32, height: 32, border: '3px solid rgba(34, 197, 94, 0.3)', borderTopColor: 'var(--success)', borderRadius: '50%', animation: 'spin 1s linear infinite' }} />
        </div>
        <style>{`
          @keyframes spin {
            to { transform: rotate(360deg); }
          }
        `}</style>
      </div>
    </div>
  );
}
