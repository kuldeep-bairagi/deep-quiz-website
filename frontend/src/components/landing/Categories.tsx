'use client';

import { motion } from 'framer-motion';
import { Code, Globe, FlaskConical, Palette, Landmark, Calculator } from 'lucide-react';

const categories = [
  { name: 'Computer Science', icon: <Code size={32} />, color: 'var(--primary)' },
  { name: 'Languages', icon: <Globe size={32} />, color: 'var(--secondary)' },
  { name: 'Science', icon: <FlaskConical size={32} />, color: 'var(--accent)' },
  { name: 'Arts & History', icon: <Landmark size={32} />, color: '#f59e0b' },
  { name: 'Mathematics', icon: <Calculator size={32} />, color: '#10b981' },
  { name: 'Design', icon: <Palette size={32} />, color: '#f43f5e' },
];

export default function Categories() {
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
            Explore <span className="text-gradient">Categories</span>
          </motion.h2>
        </div>

        <div className="grid-3">
          {categories.map((cat, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              whileHover={{ scale: 1.05 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.1 }}
              className="glass-panel"
              style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', cursor: 'pointer', borderTop: `4px solid ${cat.color}` }}
            >
              <div style={{ color: cat.color, marginBottom: '1rem' }}>
                {cat.icon}
              </div>
              <h3 style={{ fontSize: '1.25rem' }}>{cat.name}</h3>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
