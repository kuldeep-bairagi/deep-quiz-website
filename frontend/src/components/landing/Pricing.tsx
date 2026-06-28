'use client';

import { motion } from 'framer-motion';
import { useState } from 'react';
import { Check } from 'lucide-react';

const plans = [
  {
    name: 'Basic',
    price: { monthly: 0, annual: 0 },
    features: ['10 AI Quizzes per month', 'Basic Statistics', 'Community Forums'],
    cta: 'Get Started'
  },
  {
    name: 'Pro',
    price: { monthly: 12, annual: 99 },
    features: ['Unlimited AI Quizzes', 'Advanced Analytics', 'Custom Topics', 'Priority Support'],
    cta: 'Upgrade to Pro',
    popular: true
  },
  {
    name: 'Teams',
    price: { monthly: 49, annual: 490 },
    features: ['Everything in Pro', 'Team Leaderboards', 'Admin Dashboard', 'SSO Integration'],
    cta: 'Contact Sales'
  }
];

export default function Pricing() {
  const [annual, setAnnual] = useState(false);

  return (
    <section className="section" id="pricing">
      <div className="container">
        <div className="section-header">
          <motion.h2 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="section-title"
          >
            Simple, Transparent <span className="text-gradient">Pricing</span>
          </motion.h2>
          
          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '1rem', marginTop: '2rem' }}>
            <span style={{ color: !annual ? 'var(--foreground)' : 'var(--text-muted)' }}>Monthly</span>
            <button 
              onClick={() => setAnnual(!annual)}
              style={{ width: '60px', height: '32px', borderRadius: '16px', background: 'var(--surface-border)', position: 'relative', border: 'none', cursor: 'pointer' }}
            >
              <motion.div 
                animate={{ x: annual ? 28 : 4 }}
                style={{ width: '24px', height: '24px', borderRadius: '50%', background: 'var(--primary)', position: 'absolute', top: '4px' }}
              />
            </button>
            <span style={{ color: annual ? 'var(--foreground)' : 'var(--text-muted)' }}>Annually <span style={{ color: 'var(--secondary)', fontSize: '0.875rem' }}>(Save 20%)</span></span>
          </div>
        </div>

        <div className="grid-3">
          {plans.map((plan, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.1 }}
              className="glass-card"
              style={{ border: plan.popular ? '2px solid var(--primary)' : undefined, transform: plan.popular ? 'scale(1.05)' : 'none', zIndex: plan.popular ? 10 : 1 }}
            >
              {plan.popular && (
                <div style={{ position: 'absolute', top: 0, left: '50%', transform: 'translateX(-50%)', background: 'var(--primary)', padding: '0.25rem 1rem', borderBottomLeftRadius: '8px', borderBottomRightRadius: '8px', fontSize: '0.875rem', fontWeight: 600 }}>
                  Most Popular
                </div>
              )}
              <h3 style={{ fontSize: '1.5rem', marginBottom: '0.5rem', marginTop: plan.popular ? '1.5rem' : 0 }}>{plan.name}</h3>
              <div style={{ fontSize: '3rem', fontWeight: 700, margin: '1.5rem 0' }}>
                ${annual ? plan.price.annual : plan.price.monthly}
                <span style={{ fontSize: '1rem', color: 'var(--text-muted)', fontWeight: 400 }}>/{annual ? 'yr' : 'mo'}</span>
              </div>
              <ul style={{ listStyle: 'none', padding: 0, margin: '0 0 2rem 0', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {plan.features.map((feature, i) => (
                  <li key={i} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <Check size={20} style={{ color: 'var(--primary)' }} />
                    {feature}
                  </li>
                ))}
              </ul>
              <button className={`btn ${plan.popular ? 'btn-primary' : 'btn-secondary'}`} style={{ width: '100%' }}>
                {plan.cta}
              </button>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
