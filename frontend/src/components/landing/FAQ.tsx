'use client';

import { motion } from 'framer-motion';
import { useState } from 'react';
import { ChevronDown } from 'lucide-react';

const faqs = [
  { question: "How does the AI generate quizzes?", answer: "Our platform uses state-of-the-art Large Language Models fine-tuned on educational datasets. When you enter a topic, it synthesizes the core concepts and generates accurate, multiple-choice questions with detailed explanations." },
  { question: "Can I create quizzes for my students?", answer: "Absolutely! The Pro and Teams plans allow you to generate custom quizzes and share private links with your students to track their progress." },
  { question: "Is my data secure?", answer: "Yes. We use industry-standard encryption and follow strict privacy policies. Your personal data is never sold to third parties." },
  { question: "Can I cancel my subscription?", answer: "Yes, you can cancel your subscription at any time from your account settings. You will retain access until the end of your billing period." }
];

export default function FAQ() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section className="section">
      <div className="container" style={{ maxWidth: '800px' }}>
        <div className="section-header">
          <motion.h2 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="section-title"
          >
            Frequently Asked <span className="text-gradient">Questions</span>
          </motion.h2>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {faqs.map((faq, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.1 }}
              className="glass-panel"
              style={{ padding: '1.5rem', cursor: 'pointer' }}
              onClick={() => setOpenIndex(openIndex === idx ? null : idx)}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h3 style={{ fontSize: '1.125rem', margin: 0 }}>{faq.question}</h3>
                <motion.div animate={{ rotate: openIndex === idx ? 180 : 0 }}>
                  <ChevronDown size={20} className="text-muted" />
                </motion.div>
              </div>
              <motion.div 
                initial={false}
                animate={{ height: openIndex === idx ? 'auto' : 0, opacity: openIndex === idx ? 1 : 0, marginTop: openIndex === idx ? '1rem' : 0 }}
                style={{ overflow: 'hidden' }}
              >
                <p style={{ color: 'var(--text-muted)', lineHeight: 1.6 }}>{faq.answer}</p>
              </motion.div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
