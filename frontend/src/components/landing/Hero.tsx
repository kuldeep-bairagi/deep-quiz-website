'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import { ArrowRight, Sparkles } from 'lucide-react';

export default function Hero() {
  return (
    <section className="section" style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', paddingTop: '8rem' }}>
      <div className="container" style={{ textAlign: 'center', position: 'relative', zIndex: 10 }}>
        
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', background: 'rgba(99, 102, 241, 0.1)', padding: '0.5rem 1rem', borderRadius: '999px', border: '1px solid rgba(99, 102, 241, 0.2)', marginBottom: '2rem', color: 'var(--primary)' }}
        >
          <Sparkles size={16} />
          <span style={{ fontSize: '0.875rem', fontWeight: 600 }}>The Future of Learning is Here</span>
        </motion.div>

        <motion.h1 
          className="section-title"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          style={{ fontSize: 'clamp(3rem, 8vw, 5rem)', letterSpacing: '-0.02em', lineHeight: 1.1 }}
        >
          Master Any Topic with <br />
          <span className="text-gradient">AI-Powered Quizzes</span>
        </motion.h1>

        <motion.p 
          className="section-subtitle"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          style={{ maxWidth: '600px', margin: '0 auto 3rem', fontSize: '1.25rem' }}
        >
          Generate dynamic, personalized quizzes instantly. Challenge yourself, track your progress, and learn 10x faster with our intelligent learning engine.
        </motion.p>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}
        >
          <Link href="/register" className="btn btn-primary" style={{ padding: '1rem 2rem', fontSize: '1.125rem' }}>
            Start Learning Free <ArrowRight size={20} />
          </Link>
          <a href="#how-it-works" className="btn btn-secondary" style={{ padding: '1rem 2rem', fontSize: '1.125rem' }}>
            See How it Works
          </a>
        </motion.div>
      </div>
      
      {/* Abstract Shapes */}
      <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', width: '100%', height: '100%', zIndex: 1, pointerEvents: 'none' }}>
        <motion.div
          animate={{ 
            rotate: [0, 90, 0],
            scale: [1, 1.1, 1] 
          }}
          transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
          style={{ position: 'absolute', top: '20%', left: '10%', width: '300px', height: '300px', background: 'radial-gradient(circle, var(--primary-light), transparent)', filter: 'blur(40px)', borderRadius: '50%' }}
        />
        <motion.div
          animate={{ 
            rotate: [0, -90, 0],
            scale: [1, 1.2, 1] 
          }}
          transition={{ duration: 25, repeat: Infinity, ease: "linear" }}
          style={{ position: 'absolute', bottom: '10%', right: '10%', width: '400px', height: '400px', background: 'radial-gradient(circle, var(--secondary-light), transparent)', filter: 'blur(60px)', borderRadius: '50%' }}
        />
      </div>
    </section>
  );
}
