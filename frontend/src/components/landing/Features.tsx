'use client';

import { motion } from 'framer-motion';
import { Brain, Zap, Target, Trophy, ChartBar, Users } from 'lucide-react';

const features = [
  {
    icon: <Brain size={24} className="text-primary" />,
    title: 'AI Generation',
    description: 'Instantly generate high-quality questions on literally any topic using advanced AI.'
  },
  {
    icon: <Target size={24} className="text-secondary" />,
    title: 'Adaptive Difficulty',
    description: 'The engine adapts to your skill level, ensuring you are always challenged.'
  },
  {
    icon: <ChartBar size={24} className="text-accent" />,
    title: 'Deep Analytics',
    description: 'Track your learning velocity, weak points, and mastery over time.'
  },
  {
    icon: <Zap size={24} className="text-primary" />,
    title: 'Microlearning',
    description: 'Bite-sized quizzes designed for maximum retention in minimum time.'
  },
  {
    icon: <Trophy size={24} className="text-secondary" />,
    title: 'Achievements',
    description: 'Earn badges and climb the global leaderboard as you master new subjects.'
  },
  {
    icon: <Users size={24} className="text-accent" />,
    title: 'Multiplayer',
    description: 'Challenge your friends in real-time quiz battles.'
  }
];

export default function Features() {
  return (
    <section id="features" className="section" style={{ background: 'linear-gradient(to bottom, transparent, rgba(15, 23, 42, 0.3))' }}>
      <div className="container">
        <div className="section-header">
          <motion.h2 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="section-title"
          >
            Supercharge Your <span className="text-gradient-secondary">Learning</span>
          </motion.h2>
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="section-subtitle"
          >
            Our platform utilizes cutting-edge AI and cognitive science to make learning faster, easier, and much more engaging.
          </motion.p>
        </div>

        <div className="grid-3">
          {features.map((feature, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.1 }}
              className="glass-card"
              style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}
            >
              <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'rgba(255, 255, 255, 0.05)', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid var(--surface-border)' }}>
                {feature.icon}
              </div>
              <h3 style={{ fontSize: '1.25rem', marginBottom: '0.5rem' }}>{feature.title}</h3>
              <p style={{ color: 'var(--text-muted)', lineHeight: 1.6 }}>{feature.description}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
