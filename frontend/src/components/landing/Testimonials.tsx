'use client';

import { motion } from 'framer-motion';

const testimonials = [
  { quote: "This platform completely changed how I study. The AI generates exactly what I need to focus on.", author: "Sarah J.", role: "Medical Student" },
  { quote: "The adaptive difficulty keeps me in the flow state. I learned Spanish grammar in weeks instead of months.", author: "Mark T.", role: "Language Enthusiast" },
  { quote: "As a teacher, I use this to generate quizzes for my students instantly. It saves me hours every week.", author: "Emily R.", role: "High School Teacher" }
];

export default function Testimonials() {
  return (
    <section className="section">
      <div className="container">
        <div className="section-header">
          <motion.h2 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="section-title"
          >
            Loved by <span className="text-gradient">Millions</span>
          </motion.h2>
        </div>

        <div className="grid-3">
          {testimonials.map((test, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.2 }}
              className="glass-card"
            >
              <div style={{ fontSize: '3rem', color: 'var(--primary-light)', lineHeight: 1, marginBottom: '1rem' }}>"</div>
              <p style={{ fontSize: '1.125rem', lineHeight: 1.6, marginBottom: '2rem', fontStyle: 'italic' }}>{test.quote}</p>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: 'var(--surface-border)' }} />
                <div>
                  <h4 style={{ margin: 0, fontSize: '1rem' }}>{test.author}</h4>
                  <span style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>{test.role}</span>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
