'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

const posts = [
  { title: "The Science of Spaced Repetition", excerpt: "Learn how taking micro-quizzes over time drastically improves long-term memory retention.", date: "Oct 12, 2026", readTime: "5 min read" },
  { title: "How AI is Reshaping Education", excerpt: "An in-depth look at how generative models are providing personalized tutoring at scale.", date: "Oct 08, 2026", readTime: "8 min read" },
  { title: "Top 10 Tech Skills for 2027", excerpt: "We analyzed millions of quiz sessions to determine the most demanded skills in the tech industry.", date: "Oct 01, 2026", readTime: "6 min read" }
];

export default function Blog() {
  return (
    <section className="section">
      <div className="container">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '4rem' }}>
          <div>
            <motion.h2 
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="section-title"
              style={{ marginBottom: '0.5rem' }}
            >
              Latest <span className="text-gradient">Insights</span>
            </motion.h2>
            <motion.p 
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 }}
              style={{ color: 'var(--text-muted)' }}
            >
              Read our thoughts on learning, AI, and education.
            </motion.p>
          </div>
          <Link href="/blog" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--primary)', fontWeight: 600 }} className="hidden md:flex">
            View All Posts <ArrowRight size={16} />
          </Link>
        </div>

        <div className="grid-3">
          {posts.map((post, idx) => (
            <motion.article
              key={idx}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.1 }}
              className="glass-card"
              style={{ padding: 0 }}
            >
              <div style={{ height: '200px', background: 'var(--surface-border)' }} /> {/* Image Placeholder */}
              <div style={{ padding: '2rem' }}>
                <div style={{ display: 'flex', gap: '1rem', fontSize: '0.875rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>
                  <span>{post.date}</span>
                  <span>•</span>
                  <span>{post.readTime}</span>
                </div>
                <h3 style={{ fontSize: '1.25rem', marginBottom: '1rem' }}>{post.title}</h3>
                <p style={{ color: 'var(--text-muted)', lineHeight: 1.6, marginBottom: '1.5rem' }}>{post.excerpt}</p>
                <Link href="#" style={{ color: 'var(--primary)', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}>
                  Read More <ArrowRight size={16} />
                </Link>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
