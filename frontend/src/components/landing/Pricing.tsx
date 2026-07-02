'use client';

import Link from 'next/link';
import { Check } from 'lucide-react';

const PLANS = [
  {
    name: 'Free',
    price: '₹0',
    interval: 'forever',
    features: ['20 quizzes per day', 'General categories', 'Global leaderboard', 'Basic statistics', 'Community access'],
    cta: 'Get started',
    href: '/register',
    primary: false,
  },
  {
    name: 'Pro',
    price: '₹49',
    interval: 'month',
    popular: true,
    features: ['Unlimited quizzes', 'AI-generated questions', 'AI study plans', 'Advanced analytics', 'Priority support', 'No ads', 'Unlimited leaderboard'],
    cta: 'Upgrade to Pro',
    href: '/pricing',
    primary: true,
  },
  {
    name: 'Ultra',
    price: '₹99',
    interval: 'month',
    features: ['Everything in Pro', 'Unlimited AI tutor', 'Voice AI tutor', 'Custom quiz generator', 'Premium themes', 'Early access features', 'Fastest AI responses', 'Dedicated support'],
    cta: 'Go Ultra',
    href: '/pricing',
    primary: false,
  },
];

export default function Pricing() {
  return (
    <section className="section" id="pricing">
      <div className="container">
        <div className="section-header">
          <h2 className="section-title">Simple, transparent pricing</h2>
          <p className="section-subtitle">Start free. Upgrade when you need more.</p>
        </div>
        <div className="grid-3" style={{ maxWidth: 1080, margin: '0 auto' }}>
          {PLANS.map((plan) => (
            <div
              key={plan.name}
              className="card"
              style={{
                display: 'flex',
                flexDirection: 'column',
                borderColor: plan.popular ? 'var(--accent)' : undefined,
                position: 'relative',
              }}
            >
              {plan.popular && (
                <span className="badge" style={{ position: 'absolute', top: 'var(--space-4)', right: 'var(--space-4)' }}>
                  Most popular
                </span>
              )}

              <h3 style={{ fontSize: 20, fontWeight: 600, marginBottom: 'var(--space-2)' }}>{plan.name}</h3>

              <div style={{ display: 'flex', alignItems: 'baseline', gap: 'var(--space-1)', marginBottom: 'var(--space-6)' }}>
                <span style={{ fontSize: 40, fontWeight: 700, letterSpacing: '-0.03em', lineHeight: 1 }}>{plan.price}</span>
                <span style={{ fontSize: 14, color: 'var(--text-tertiary)' }}>/ {plan.interval}</span>
              </div>

              <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 'var(--space-3)', flex: 1 }}>
                {plan.features.map((f) => (
                  <li key={f} style={{ display: 'flex', alignItems: 'flex-start', gap: 'var(--space-2)' }}>
                    <Check size={16} style={{ color: plan.popular ? 'var(--accent)' : 'var(--text-tertiary)', marginTop: 2, flexShrink: 0 }} />
                    <span style={{ fontSize: 14, color: 'var(--text-secondary)' }}>{f}</span>
                  </li>
                ))}
              </ul>

              <Link
                href={plan.href}
                className={`btn ${plan.primary ? 'btn-primary' : 'btn-secondary'}`}
                style={{ width: '100%', marginTop: 'var(--space-6)' }}
              >
                {plan.cta}
              </Link>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
