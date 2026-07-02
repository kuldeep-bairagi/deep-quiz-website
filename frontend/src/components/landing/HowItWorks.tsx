'use client';

const STEPS = [
  { num: '1', title: 'Pick a subject', description: 'Choose from dozens of categories or let AI suggest topics based on your goals.' },
  { num: '2', title: 'Take a quiz', description: 'Answer AI-generated questions tailored to your level. Get instant feedback.' },
  { num: '3', title: 'Review & learn', description: 'See detailed explanations for every answer. Understand why, not just what.' },
  { num: '4', title: 'Track progress', description: 'Watch your knowledge grow with detailed analytics and achievement milestones.' },
];

export default function HowItWorks() {
  return (
    <section className="section" id="how-it-works">
      <div className="container">
        <div className="section-header">
          <h2 className="section-title">How it works</h2>
          <p className="section-subtitle">Get started in minutes. No credit card required.</p>
        </div>
        <div className="grid-4">
          {STEPS.map((step) => (
            <div key={step.num} style={{ textAlign: 'center' }}>
              <div style={{
                width: 32,
                height: 32,
                borderRadius: 'var(--radius-full)',
                background: 'var(--accent)',
                color: '#fff',
                fontSize: 13,
                fontWeight: 600,
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}>
                {step.num}
              </div>
              <h3 style={{ fontSize: 16, fontWeight: 600, marginTop: 'var(--space-4)' }}>{step.title}</h3>
              <p style={{ fontSize: 14, color: 'var(--text-secondary)', lineHeight: 1.6, marginTop: 'var(--space-2)' }}>{step.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
