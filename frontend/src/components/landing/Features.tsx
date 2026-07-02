'use client';

import { Brain, BarChart3, Target, Clock, Trophy, Sparkles } from 'lucide-react';

const FEATURES = [
  { icon: Brain, title: 'AI-Generated Quizzes', description: 'Questions created by AI that adapt to your knowledge level and learning goals.' },
  { icon: BarChart3, title: 'Progress Analytics', description: 'Detailed insights into your strengths, weaknesses, and improvement over time.' },
  { icon: Target, title: 'Adaptive Difficulty', description: 'Questions get harder as you improve. Always learning at the right level.' },
  { icon: Clock, title: 'Spaced Repetition', description: 'Review mistakes at optimal intervals so knowledge sticks long-term.' },
  { icon: Trophy, title: 'Leaderboards', description: 'Compete with learners worldwide. Earn XP and climb the ranks.' },
  { icon: Sparkles, title: 'AI Tutor', description: 'Get explanations, study plans, and personalized guidance from an AI assistant.' },
];

export default function Features() {
  return (
    <section className="section" id="features">
      <div className="container">
        <div className="section-header">
          <h2 className="section-title">Built for effective learning</h2>
          <p className="section-subtitle">Every feature is designed to help you retain knowledge, not just consume it.</p>
        </div>
        <div className="grid-3">
          {FEATURES.map((f) => (
            <div key={f.title} className="card">
              <f.icon size={20} style={{ color: 'var(--accent)', marginBottom: 'var(--space-3)' }} />
              <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 'var(--space-2)' }}>{f.title}</h3>
              <p style={{ fontSize: 14, color: 'var(--text-secondary)', lineHeight: 1.6 }}>{f.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
