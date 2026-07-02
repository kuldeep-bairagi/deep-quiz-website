'use client';

import { useRouter } from 'next/navigation';
import { XCircle } from 'lucide-react';

export default function PaymentFailedPage() {
  const router = useRouter();

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 'var(--space-4)' }}>
      <div 
        style={{ 
          background: 'rgba(239, 68, 68, 0.1)', 
          border: '1px solid rgba(239, 68, 68, 0.2)', 
          padding: 'var(--space-10)', 
          borderRadius: 'var(--radius-3xl)', 
          textAlign: 'center',
          maxWidth: 400,
          width: '100%'
        }}
      >
        <XCircle style={{ color: 'var(--error)', margin: '0 auto var(--space-6) auto' }} size={64} />
        <h1 style={{ fontSize: 24, fontWeight: 900, marginBottom: 'var(--space-2)' }}>Payment Failed</h1>
        <p style={{ color: 'var(--text-secondary)', marginBottom: 'var(--space-8)' }}>
          There was an issue processing your payment. Please try again.
        </p>
        <button 
          onClick={() => router.push('/pricing')}
          className="btn btn-primary"
          style={{ width: '100%' }}
        >
          Try Again
        </button>
      </div>
    </div>
  );
}
