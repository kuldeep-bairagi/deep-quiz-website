'use client';

const TESTIMONIALS = [
  {
    quote: "I used to forget everything I studied. Deep Quiz's spaced repetition changed that completely. My exam scores went up 30% in two months.",
    name: 'Priya Sharma',
    role: 'Medical Student',
  },
  {
    quote: "The AI tutor explains things better than most textbooks. I use it every day to prepare for competitive exams.",
    name: 'Rahul Verma',
    role: 'UPSC Aspirant',
  },
  {
    quote: "Our team uses Deep Quiz for onboarding new engineers. The custom quiz generator saves us hours every week.",
    name: 'Ananya Patel',
    role: 'Engineering Manager',
  },
];

export default function Testimonials() {
  return (
    <section className="section" id="testimonials">
      <div className="container">
        <div className="section-header">
          <h2 className="section-title">Trusted by learners</h2>
          <p className="section-subtitle">See what students and professionals are saying.</p>
        </div>
        <div className="grid-3">
          {TESTIMONIALS.map((t) => (
            <div key={t.name} className="card">
              <p style={{ fontSize: 15, color: 'var(--text-secondary)', lineHeight: 1.6, fontStyle: 'italic', flex: 1 }}>
                &ldquo;{t.quote}&rdquo;
              </p>
              <div style={{ borderTop: '1px solid var(--border-default)', marginTop: 'var(--space-4)', paddingTop: 'var(--space-4)' }}>
                <p style={{ fontSize: 14, fontWeight: 600 }}>{t.name}</p>
                <p style={{ fontSize: 13, color: 'var(--text-tertiary)' }}>{t.role}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
