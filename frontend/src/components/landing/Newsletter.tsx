'use client';

import { motion } from 'framer-motion';

export default function Newsletter() {
  return (
    <section className="section" style={{ paddingBottom: 0 }}>
      <div className="container">
        <motion.div 
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          style={{ 
            background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.2), rgba(236, 72, 153, 0.1))',
            borderRadius: 'var(--radius-lg)',
            padding: '4rem 2rem',
            textAlign: 'center',
            border: '1px solid rgba(255, 255, 255, 0.05)',
            position: 'relative',
            overflow: 'hidden'
          }}
        >
          {/* Decorative Glow */}
          <div style={{ position: 'absolute', top: 0, left: '50%', transform: 'translate(-50%, -50%)', width: '300px', height: '300px', background: 'var(--primary)', filter: 'blur(100px)', opacity: 0.2 }} />
          
          <h2 style={{ fontSize: '2.5rem', marginBottom: '1rem', position: 'relative', zIndex: 1 }}>Join the Learning <span className="text-gradient">Revolution</span></h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '1.125rem', marginBottom: '2rem', maxWidth: '600px', margin: '0 auto 2rem', position: 'relative', zIndex: 1 }}>
            Subscribe to our newsletter for weekly tips on accelerated learning and updates on new AI features.
          </p>
          
          <form style={{ display: 'flex', gap: '0.5rem', maxWidth: '500px', margin: '0 auto', position: 'relative', zIndex: 1 }} onSubmit={(e) => e.preventDefault()}>
            <input type="email" placeholder="Enter your email" className="input-field" style={{ flex: 1, border: '1px solid rgba(255, 255, 255, 0.1)' }} required />
            <button type="submit" className="btn btn-primary" style={{ padding: '0.875rem 2rem' }}>Subscribe</button>
          </form>
        </motion.div>
      </div>
    </section>
  );
}
