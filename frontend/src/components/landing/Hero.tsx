'use client';

import Link from 'next/link';
import RedirectIfAuthenticated from '@/components/auth/RedirectIfAuthenticated';

export default function Hero() {
  return (
    <section style={{ paddingTop: 'var(--space-24)', paddingBottom: 'var(--space-16)' }}>
      <RedirectIfAuthenticated />
      <div className="container" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
        <h1 style={{
          fontSize: 'clamp(32px, 5vw, 48px)',
          fontWeight: 700,
          letterSpacing: '-0.03em',
          lineHeight: 1.1,
          maxWidth: 680,
          marginBottom: 'var(--space-4)',
        }}>
          Master any subject, one quiz at a time
        </h1>
        <p style={{
          fontSize: 18,
          color: 'var(--text-secondary)',
          lineHeight: 1.6,
          maxWidth: 560,
          marginBottom: 'var(--space-8)',
        }}>
          Deep Quiz uses AI to create personalized quizzes that adapt to your learning pace. Track your progress, compete with others, and actually remember what you learn.
        </p>
        <div style={{ display: 'flex', gap: 'var(--space-3)', flexWrap: 'wrap', justifyContent: 'center' }}>
          <Link href="/register" className="btn btn-primary btn-lg">Start learning free</Link>
          <Link href="/pricing" className="btn btn-secondary btn-lg">See pricing →</Link>
        </div>
      </div>
    </section>
  );
}
