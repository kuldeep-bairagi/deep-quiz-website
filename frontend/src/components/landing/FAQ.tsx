'use client';

import { useState } from 'react';
import { ChevronDown } from 'lucide-react';

const FAQS = [
  {
    q: 'Is Deep Quiz really free?',
    a: 'Yes. The free plan includes 20 quizzes per day across all general categories. No credit card required.',
  },
  {
    q: 'How does the AI generate questions?',
    a: 'Our AI analyzes subject material and creates questions at appropriate difficulty levels. Questions are reviewed for accuracy and relevance.',
  },
  {
    q: 'Can I use Deep Quiz for exam preparation?',
    a: 'Absolutely. Many students use Deep Quiz for competitive exams, university courses, and professional certifications. The adaptive difficulty ensures you are always challenged.',
  },
  {
    q: 'What payment methods do you accept?',
    a: 'We accept credit/debit cards via Stripe and UPI/NetBanking via Razorpay. All payments are processed securely.',
  },
  {
    q: 'Can I cancel my subscription anytime?',
    a: 'Yes. You can cancel anytime from your dashboard. Your access continues until the end of the billing period.',
  },
];

export default function FAQ() {
  const [open, setOpen] = useState<number | null>(null);

  return (
    <section className="section" id="faq">
      <div className="container">
        <div className="section-header">
          <h2 className="section-title">Frequently asked questions</h2>
          <p className="section-subtitle">Everything you need to know about Deep Quiz.</p>
        </div>
        <div style={{ maxWidth: 720, margin: '0 auto' }}>
          {FAQS.map((faq, i) => (
            <div key={i} style={{ borderBottom: '1px solid var(--border-default)' }}>
              <button
                onClick={() => setOpen(open === i ? null : i)}
                aria-expanded={open === i}
                style={{
                  width: '100%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: 'var(--space-5) 0',
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  color: 'var(--text-primary)',
                  fontSize: 16,
                  fontWeight: 500,
                  textAlign: 'left',
                }}
              >
                {faq.q}
                <ChevronDown
                  size={18}
                  style={{
                    color: 'var(--text-tertiary)',
                    flexShrink: 0,
                    transition: 'transform 200ms ease',
                    transform: open === i ? 'rotate(180deg)' : 'rotate(0)',
                  }}
                />
              </button>
              <div style={{
                display: 'grid',
                gridTemplateRows: open === i ? '1fr' : '0fr',
                transition: 'grid-template-rows 200ms ease',
              }}>
                <div style={{ overflow: 'hidden' }}>
                  <p style={{
                    fontSize: 14,
                    color: 'var(--text-secondary)',
                    lineHeight: 1.6,
                    paddingBottom: 'var(--space-5)',
                  }}>
                    {faq.a}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
