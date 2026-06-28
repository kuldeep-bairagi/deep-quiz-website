'use client';

import { motion } from 'framer-motion';

const stats = [
  { label: 'Active Users', value: '2M+' },
  { label: 'Quizzes Taken', value: '15M+' },
  { label: 'Topics Covered', value: '100K+' },
  { label: 'Average Score Increase', value: '45%' },
];

export default function Statistics() {
  return (
    <section className="section" style={{ background: 'linear-gradient(to top, rgba(99, 102, 241, 0.1), transparent)' }}>
      <div className="container">
        <div className="grid-4">
          {stats.map((stat, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.1 }}
              style={{ textAlign: 'center' }}
            >
              <h3 className="text-gradient" style={{ fontSize: '3rem', marginBottom: '0.5rem' }}>{stat.value}</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '1.125rem', fontWeight: 500 }}>{stat.label}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
