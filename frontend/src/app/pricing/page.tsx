'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { subscriptionsAPI } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { Check, CreditCard, Loader2, ShieldCheck } from 'lucide-react';

const PLANS = [
  {
    id: 'FREE',
    name: 'Free',
    price: '₹0',
    interval: 'forever',
    description: 'Get started with basic quizzes and community features.',
    features: [
      '20 quizzes per day',
      'General categories',
      'Global leaderboard',
      'Basic statistics',
      'Community access',
    ],
  },
  {
    id: 'PRO',
    name: 'Pro',
    price: { MONTH: '₹49', YEAR: '₹490' },
    popular: true,
    description: 'Unlimited access with AI-powered learning tools.',
    features: [
      'Unlimited quizzes',
      'AI-generated questions',
      'AI study plans',
      'Advanced analytics',
      'Unlimited leaderboard',
      'Priority support',
      'No ads',
    ],
  },
  {
    id: 'ULTRA',
    name: 'Ultra',
    price: { MONTH: '₹99', YEAR: '₹990' },
    description: 'Everything in Pro plus premium AI features.',
    features: [
      'Everything in Pro',
      'Unlimited AI tutor',
      'Voice AI tutor',
      'Custom quiz generator',
      'Premium themes',
      'Early access features',
      'Fastest AI responses',
      'Dedicated support',
    ],
  },
];

export default function PricingPage() {
  const { isAuthenticated } = useAuth();
  const router = useRouter();

  const [interval, setInterval] = useState<'MONTH' | 'YEAR'>('MONTH');
  const [provider, setProvider] = useState<'STRIPE' | 'RAZORPAY'>('STRIPE');
  const [couponCode, setCouponCode] = useState('');
  const [loading, setLoading] = useState<string | null>(null);
  const [couponStatus, setCouponStatus] = useState<any>(null);
  const [error, setError] = useState('');

  const handleValidateCoupon = async () => {
    try {
      const res = await subscriptionsAPI.validateCoupon(couponCode);
      setCouponStatus(res);
      setError('');
    } catch (err: any) {
      setCouponStatus(null);
      setError(err.message || 'Invalid coupon');
    }
  };

  const handleCheckout = async (planId: string) => {
    if (planId === 'FREE') {
      router.push(isAuthenticated ? '/dashboard' : '/register');
      return;
    }

    if (!isAuthenticated) {
      router.push('/login?redirect=/pricing');
      return;
    }

    setLoading(planId);
    setError('');
    try {
      const res = await subscriptionsAPI.checkout({
        provider,
        plan: planId,
        interval,
        couponCode: couponStatus ? couponCode : undefined,
      });
      if (res.url) {
        router.push(res.url);
      }
    } catch (err: any) {
      setError(err.message || 'Checkout failed');
    } finally {
      setLoading(null);
    }
  };

  const getPrice = (plan: typeof PLANS[number]) => {
    if (typeof plan.price === 'string') return plan.price;
    return plan.price[interval];
  };

  const getInterval = (plan: typeof PLANS[number]) => {
    if (typeof plan.price === 'string') return plan.interval;
    return interval === 'MONTH' ? 'month' : 'year';
  };

  return (
    <div className="container" style={{ paddingTop: 'var(--space-24)', paddingBottom: 'var(--space-24)' }}>
      {/* Header */}
      <div style={{ textAlign: 'center', maxWidth: 600, margin: '0 auto var(--space-12)' }}>
        <h1 style={{ fontSize: 36, fontWeight: 700, letterSpacing: '-0.03em', marginBottom: 'var(--space-3)' }}>
          Simple, transparent pricing
        </h1>
        <p style={{ fontSize: 16, color: 'var(--text-secondary)', lineHeight: 1.6 }}>
          Start free. Upgrade when you need more.
        </p>

        {/* Interval Toggle */}
        <div style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 'var(--space-1)',
          marginTop: 'var(--space-8)',
          background: 'var(--bg-surface-1)',
          border: '1px solid var(--border-default)',
          borderRadius: 'var(--radius-full)',
          padding: 4,
        }}>
          <button
            onClick={() => setInterval('MONTH')}
            style={{
              height: 36,
              padding: '0 20px',
              borderRadius: 'var(--radius-full)',
              border: 'none',
              fontSize: 14,
              fontWeight: 500,
              cursor: 'pointer',
              transition: 'all 150ms ease',
              background: interval === 'MONTH' ? 'var(--bg-surface-3)' : 'transparent',
              color: interval === 'MONTH' ? 'var(--text-primary)' : 'var(--text-tertiary)',
            }}
          >
            Monthly
          </button>
          <button
            onClick={() => setInterval('YEAR')}
            style={{
              height: 36,
              padding: '0 20px',
              borderRadius: 'var(--radius-full)',
              border: 'none',
              fontSize: 14,
              fontWeight: 500,
              cursor: 'pointer',
              transition: 'all 150ms ease',
              background: interval === 'YEAR' ? 'var(--bg-surface-3)' : 'transparent',
              color: interval === 'YEAR' ? 'var(--text-primary)' : 'var(--text-tertiary)',
              display: 'flex',
              alignItems: 'center',
              gap: 'var(--space-2)',
            }}
          >
            Yearly
            <span style={{
              fontSize: 11,
              fontWeight: 600,
              color: 'var(--success)',
              background: 'rgba(34, 197, 94, 0.12)',
              padding: '2px 8px',
              borderRadius: 'var(--radius-full)',
            }}>
              Save 20%
            </span>
          </button>
        </div>
      </div>

      {error && (
        <div style={{
          maxWidth: 480,
          margin: '0 auto var(--space-8)',
          padding: 'var(--space-3) var(--space-4)',
          background: 'rgba(239, 68, 68, 0.08)',
          border: '1px solid rgba(239, 68, 68, 0.2)',
          borderRadius: 'var(--radius-md)',
          color: 'var(--error)',
          fontSize: 14,
          fontWeight: 500,
          textAlign: 'center',
        }}>
          {error}
        </div>
      )}

      {/* Pricing Grid */}
      <div className="grid-3" style={{ maxWidth: 1080, margin: '0 auto', alignItems: 'stretch' }}>
        {PLANS.map((plan) => (
          <div
            key={plan.id}
            className="card"
            style={{
              display: 'flex',
              flexDirection: 'column',
              borderColor: plan.popular ? 'var(--accent)' : undefined,
              position: 'relative',
            }}
          >
            {plan.popular && (
              <div style={{
                position: 'absolute',
                top: 'var(--space-4)',
                right: 'var(--space-4)',
                fontSize: 11,
                fontWeight: 600,
                color: '#fff',
                background: 'var(--accent)',
                padding: '4px 10px',
                borderRadius: 'var(--radius-full)',
                letterSpacing: '0.02em',
              }}>
                Most popular
              </div>
            )}

            {/* Plan Header */}
            <div style={{ marginBottom: 'var(--space-6)' }}>
              <h3 style={{ fontSize: 20, fontWeight: 600, marginBottom: 'var(--space-2)' }}>{plan.name}</h3>
              <p style={{ fontSize: 14, color: 'var(--text-secondary)', lineHeight: 1.5, minHeight: 42 }}>
                {plan.description}
              </p>
            </div>

            {/* Price */}
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 'var(--space-1)', marginBottom: 'var(--space-6)' }}>
              <span style={{ fontSize: 48, fontWeight: 700, letterSpacing: '-0.03em', lineHeight: 1 }}>
                {getPrice(plan)}
              </span>
              <span style={{ fontSize: 14, color: 'var(--text-tertiary)', fontWeight: 500 }}>
                / {getInterval(plan)}
              </span>
            </div>

            {/* Features */}
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 'var(--space-3)', flex: 1 }}>
              {plan.features.map((feature) => (
                <li key={feature} style={{ display: 'flex', alignItems: 'flex-start', gap: 'var(--space-2)' }}>
                  <Check
                    size={16}
                    style={{
                      color: plan.popular ? 'var(--accent)' : 'var(--text-tertiary)',
                      marginTop: 2,
                      flexShrink: 0,
                    }}
                  />
                  <span style={{ fontSize: 14, color: 'var(--text-secondary)' }}>{feature}</span>
                </li>
              ))}
            </ul>

            {/* CTA Button */}
            <button
              onClick={() => handleCheckout(plan.id)}
              disabled={loading !== null}
              className={`btn ${plan.popular ? 'btn-primary' : 'btn-secondary'}`}
              style={{
                width: '100%',
                marginTop: 'var(--space-6)',
                height: 44,
              }}
            >
              {loading === plan.id ? (
                <Loader2 size={18} style={{ animation: 'spin 1s linear infinite' }} />
              ) : (
                plan.id === 'FREE'
                  ? (isAuthenticated ? 'Current plan' : 'Get started')
                  : plan.id === 'PRO'
                  ? 'Upgrade to Pro'
                  : 'Go Ultra'
              )}
            </button>
          </div>
        ))}
      </div>

      {/* Checkout Configuration */}
      <div style={{ maxWidth: 720, margin: 'var(--space-24) auto 0' }}>
        <div className="card" style={{ padding: 'var(--space-8)' }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: 'var(--space-6)',
            paddingBottom: 'var(--space-6)',
            borderBottom: '1px solid var(--border-default)',
            flexWrap: 'wrap',
            gap: 'var(--space-4)',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
              <CreditCard size={20} style={{ color: 'var(--text-secondary)' }} />
              <div>
                <h3 style={{ fontSize: 16, fontWeight: 600 }}>Checkout settings</h3>
                <p style={{ fontSize: 13, color: 'var(--text-tertiary)' }}>Configure payment before upgrading</p>
              </div>
            </div>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: 'var(--space-2)',
              fontSize: 12,
              fontWeight: 500,
              color: 'var(--success)',
            }}>
              <ShieldCheck size={14} />
              Secure checkout
            </div>
          </div>

          <div className="grid-2">
            {/* Provider */}
            <div>
              <label style={{ display: 'block', fontSize: 13, fontWeight: 500, color: 'var(--text-tertiary)', marginBottom: 'var(--space-3)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                Payment provider
              </label>
              <div style={{
                display: 'flex',
                gap: 'var(--space-2)',
              }}>
                {(['STRIPE', 'RAZORPAY'] as const).map(p => (
                  <button
                    key={p}
                    onClick={() => setProvider(p)}
                    className={`btn ${provider === p ? 'btn-primary' : 'btn-secondary'} btn-sm`}
                    style={{ flex: 1 }}
                  >
                    {p === 'STRIPE' ? 'Stripe' : 'Razorpay'}
                  </button>
                ))}
              </div>
            </div>

            {/* Coupon */}
            <div>
              <label style={{ display: 'block', fontSize: 13, fontWeight: 500, color: 'var(--text-tertiary)', marginBottom: 'var(--space-3)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                Promo code
              </label>
              <div style={{ display: 'flex', gap: 'var(--space-2)' }}>
                <input
                  type="text"
                  value={couponCode}
                  onChange={(e) => {
                    setCouponCode(e.target.value.toUpperCase());
                    setCouponStatus(null);
                    setError('');
                  }}
                  placeholder="Enter code"
                  className="input-field"
                  style={{ flex: 1 }}
                />
                <button
                  onClick={handleValidateCoupon}
                  disabled={!couponCode || !!couponStatus}
                  className="btn btn-secondary btn-sm"
                >
                  {couponStatus ? 'Applied' : 'Apply'}
                </button>
              </div>
              {couponStatus && (
                <p style={{ fontSize: 13, color: 'var(--success)', marginTop: 'var(--space-2)', fontWeight: 500 }}>
                  {couponStatus.discountPercent}% discount applied
                </p>
              )}
            </div>
          </div>
        </div>
      </div>

      <style jsx>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}
