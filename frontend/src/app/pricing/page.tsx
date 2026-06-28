'use client';

import { useState } from 'react';
import Navbar from '@/components/layout/Navbar';
import { subscriptionsAPI } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { motion } from 'framer-motion';

export default function PricingPage() {
  const { isAuthenticated } = useAuth();
  
  const [interval, setInterval] = useState<'MONTH' | 'YEAR'>('MONTH');
  const [provider, setProvider] = useState<'STRIPE' | 'RAZORPAY'>('STRIPE');
  const [couponCode, setCouponCode] = useState('');
  const [loading, setLoading] = useState<string | null>(null);
  const [couponStatus, setCouponStatus] = useState<any>(null);
  const [error, setError] = useState('');

  const plans = [
    {
      id: 'FREE',
      name: 'Free',
      price: '$0',
      features: ['Basic Quizzes', 'Global Leaderboard', 'Standard Gamification']
    },
    {
      id: 'PRO',
      name: 'Pro',
      price: interval === 'MONTH' ? '$9.99' : '$99.99',
      features: ['Everything in Free', 'Unlimited AI Quizzes', 'AI Study Plans', 'Advanced Analytics']
    },
    {
      id: 'PREMIUM',
      name: 'Premium',
      price: interval === 'MONTH' ? '$19.99' : '$199.99',
      features: ['Everything in Pro', 'Custom AI Avatars', 'Personalized AI Tutor', 'Priority Support']
    }
  ];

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

  const handleCheckout = async (plan: string) => {
    if (!isAuthenticated) {
      window.location.href = '/login?redirect=/pricing';
      return;
    }
    if (plan === 'FREE') return;

    setLoading(plan);
    try {
      const res = await subscriptionsAPI.checkout({
        provider,
        plan,
        interval,
        couponCode: couponStatus ? couponCode : undefined
      });
      
      if (res.url) {
        window.location.href = res.url;
      }
    } catch (err: any) {
      setError(err.message || 'Checkout failed');
      setLoading(null);
    }
  };

  return (
    <div className="min-h-screen bg-[var(--bg-primary)] text-white font-sans flex flex-col">
      <Navbar />
      
      <main className="flex-1 max-w-6xl mx-auto w-full px-6 pt-24 pb-12 flex flex-col items-center">
        <h1 className="text-4xl md:text-5xl font-black tracking-tight mb-4">Choose Your Plan</h1>
        <p className="text-white/50 mb-8 max-w-xl text-center">Unlock the full power of the AI Quiz Engine to accelerate your learning.</p>
        
        {/* Interval Toggle */}
        <div className="bg-white/5 p-1 rounded-xl flex items-center mb-12">
          <button 
            onClick={() => setInterval('MONTH')}
            className={`px-6 py-2 rounded-lg text-sm font-bold transition-colors ${interval === 'MONTH' ? 'bg-blue-600' : 'hover:bg-white/10'}`}
          >
            Monthly
          </button>
          <button 
            onClick={() => setInterval('YEAR')}
            className={`px-6 py-2 rounded-lg text-sm font-bold transition-colors ${interval === 'YEAR' ? 'bg-blue-600' : 'hover:bg-white/10'}`}
          >
            Yearly <span className="text-green-400 ml-1 text-xs">Save 20%</span>
          </button>
        </div>

        {error && (
          <div className="bg-red-500/20 text-red-400 px-6 py-3 rounded-xl border border-red-500/50 mb-8 font-bold">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 w-full">
          {plans.map(plan => (
            <motion.div 
              key={plan.id}
              whileHover={{ y: -5 }}
              className={`bg-white/5 border rounded-3xl p-8 flex flex-col ${plan.id === 'PRO' ? 'border-blue-500 relative bg-blue-900/10' : 'border-white/10'}`}
            >
              {plan.id === 'PRO' && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-blue-500 text-white px-3 py-1 rounded-full text-xs font-bold tracking-widest uppercase">
                  Most Popular
                </div>
              )}
              
              <h3 className="text-xl font-bold mb-2">{plan.name}</h3>
              <div className="text-4xl font-black mb-6">{plan.price}<span className="text-sm font-normal text-white/50">/{interval.toLowerCase()}</span></div>
              
              <ul className="space-y-4 mb-8 flex-1">
                {plan.features.map(f => (
                  <li key={f} className="flex items-center gap-3 text-sm">
                    <span className="text-blue-500">✓</span> {f}
                  </li>
                ))}
              </ul>

              <button 
                onClick={() => handleCheckout(plan.id)}
                disabled={loading === plan.id || plan.id === 'FREE'}
                className={`w-full py-4 rounded-xl font-bold transition-all ${
                  plan.id === 'FREE' 
                    ? 'bg-white/10 text-white/50 cursor-not-allowed' 
                    : plan.id === 'PRO' 
                      ? 'bg-blue-600 hover:bg-blue-500 text-white' 
                      : 'bg-purple-600 hover:bg-purple-500 text-white'
                }`}
              >
                {loading === plan.id ? 'Processing...' : plan.id === 'FREE' ? 'Current Plan' : `Get ${plan.name}`}
              </button>
            </motion.div>
          ))}
        </div>

        {/* Configuration section */}
        <div className="mt-16 bg-white/5 border border-white/10 p-8 rounded-3xl w-full max-w-2xl">
          <h3 className="text-xl font-bold mb-6">Payment Configuration</h3>
          
          <div className="flex flex-col md:flex-row gap-8">
            <div className="flex-1">
              <label className="block text-xs font-bold text-white/50 uppercase tracking-widest mb-3">Payment Gateway</label>
              <div className="flex gap-4">
                <button 
                  onClick={() => setProvider('STRIPE')}
                  className={`flex-1 py-3 border rounded-xl font-bold transition-all ${provider === 'STRIPE' ? 'bg-blue-600/20 border-blue-500 text-blue-400' : 'border-white/10 hover:bg-white/5'}`}
                >
                  Stripe
                </button>
                <button 
                  onClick={() => setProvider('RAZORPAY')}
                  className={`flex-1 py-3 border rounded-xl font-bold transition-all ${provider === 'RAZORPAY' ? 'bg-indigo-600/20 border-indigo-500 text-indigo-400' : 'border-white/10 hover:bg-white/5'}`}
                >
                  Razorpay
                </button>
              </div>
            </div>

            <div className="flex-1">
              <label className="block text-xs font-bold text-white/50 uppercase tracking-widest mb-3">Coupon Code</label>
              <div className="flex gap-2">
                <input 
                  type="text" 
                  value={couponCode}
                  onChange={e => { setCouponCode(e.target.value); setCouponStatus(null); }}
                  placeholder="Enter code"
                  className="w-full bg-black/30 border border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-blue-500"
                />
                <button 
                  onClick={handleValidateCoupon}
                  className="bg-white/10 hover:bg-white/20 px-4 rounded-xl font-bold text-sm transition-colors"
                >
                  Apply
                </button>
              </div>
              {couponStatus && (
                <div className="text-green-400 text-xs mt-2 font-bold">
                  Valid! {couponStatus.discountPercent}% off applied.
                </div>
              )}
            </div>
          </div>
        </div>

      </main>
    </div>
  );
}
