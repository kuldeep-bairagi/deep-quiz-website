'use client';

import { motion } from 'framer-motion';

const steps = [
  {
    number: '01',
    title: 'Choose a Topic',
    description: 'Select from thousands of community categories or type literally anything you want to learn.',
  },
  {
    number: '02',
    title: 'AI Generates Quiz',
    description: 'Our engine creates a personalized, highly accurate quiz in under 3 seconds.',
  },
  {
    number: '03',
    title: 'Play & Learn',
    description: 'Answer questions, get instant feedback, and read detailed AI explanations for your mistakes.',
  },
  {
    number: '04',
    title: 'Track Mastery',
    description: 'Watch your stats grow as you move from beginner to absolute expert.',
  }
];

export default function HowItWorks() {
  return (
    <section id="how-it-works" className="section">
      <div className="container">
        <div className="section-header">
          <motion.h2 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="section-title"
          >
            How It <span className="text-gradient">Works</span>
          </motion.h2>
        </div>

        <div className="grid-4" style={{ position: 'relative' }}>
          {/* Connecting Line */}
          <div style={{ position: 'absolute', top: '24px', left: '10%', right: '10%', height: '2px', background: 'linear-gradient(90deg, transparent, var(--primary), transparent)', opacity: 0.3, zIndex: 0, display: 'none' }} className="hidden md:block" />

          {steps.map((step, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.15 }}
              style={{ position: 'relative', zIndex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}
            >
              <div style={{ width: '48px', height: '48px', borderRadius: '50%', background: 'linear-gradient(135deg, var(--primary), var(--accent))', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', fontSize: '1.25rem', marginBottom: '1.5rem', boxShadow: '0 0 20px rgba(99, 102, 241, 0.4)' }}>
                {step.number}
              </div>
              <h3 style={{ fontSize: '1.25rem', marginBottom: '1rem' }}>{step.title}</h3>
              <p style={{ color: 'var(--text-muted)', lineHeight: 1.6 }}>{step.description}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
