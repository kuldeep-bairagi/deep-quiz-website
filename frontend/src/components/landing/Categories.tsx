'use client';

import Link from 'next/link';
import { Atom, Code, Globe, BookOpen, Calculator, Palette } from 'lucide-react';

const CATEGORIES = [
  { icon: Atom, name: 'Science', count: '120+ questions' },
  { icon: Code, name: 'Technology', count: '95+ questions' },
  { icon: Globe, name: 'General Knowledge', count: '200+ questions' },
  { icon: BookOpen, name: 'History', count: '80+ questions' },
  { icon: Calculator, name: 'Mathematics', count: '110+ questions' },
  { icon: Palette, name: 'Arts', count: '65+ questions' },
];

export default function Categories() {
  return (
    <section className="section" id="categories">
      <div className="container">
        <div className="section-header">
          <h2 className="section-title">Explore subjects</h2>
          <p className="section-subtitle">Start with what interests you. Add more anytime.</p>
        </div>
        <div className="grid-3">
          {CATEGORIES.map((cat) => (
            <Link href="/register" key={cat.name} className="card" style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-4)', textDecoration: 'none' }}>
              <cat.icon size={20} style={{ color: 'var(--accent)', flexShrink: 0 }} />
              <div>
                <h3 style={{ fontSize: 16, fontWeight: 600 }}>{cat.name}</h3>
                <p style={{ fontSize: 14, color: 'var(--text-tertiary)' }}>{cat.count}</p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
