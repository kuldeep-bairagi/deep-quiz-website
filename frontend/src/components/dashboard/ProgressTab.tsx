'use client';

import { Award, ScrollText } from 'lucide-react';

interface ProgressTabProps {
  data: any;
}

export default function ProgressTab({ data }: ProgressTabProps) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
      {/* Badges */}
      <div className="card">
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)', marginBottom: 'var(--space-6)' }}>
          <Award size={18} style={{ color: 'var(--accent)' }} />
          <h3 style={{ fontSize: 16, fontWeight: 600 }}>Your Badges</h3>
        </div>

        {data.achievements.length === 0 ? (
          <p style={{
            color: 'var(--text-tertiary)', textAlign: 'center',
            padding: 'var(--space-8)',
            border: '1px dashed var(--border-default)',
            borderRadius: 'var(--radius-md)', fontSize: 14,
          }}>
            No badges yet. Start taking quizzes to earn your first badge!
          </p>
        ) : (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-4)' }}>
            {data.achievements.map((badge: any, i: number) => (
              <div key={i} className="stat-card" style={{
                display: 'flex', flexDirection: 'column', alignItems: 'center',
                textAlign: 'center', width: 120, padding: 'var(--space-4)',
              }}>
                <span style={{ fontSize: 32, marginBottom: 'var(--space-2)' }}>{badge.iconUrl}</span>
                <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-secondary)' }}>
                  {badge.name.replace('_', ' ')}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Certificates */}
      <div className="card">
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)', marginBottom: 'var(--space-6)' }}>
          <ScrollText size={18} style={{ color: '#f59e0b' }} />
          <h3 style={{ fontSize: 16, fontWeight: 600 }}>Certificates</h3>
        </div>

        {data.history.filter((h: any) => h.score >= 80).length === 0 ? (
          <p style={{ color: 'var(--text-tertiary)', fontSize: 14 }}>
            Score 80% or higher on any quiz to earn a certificate.
          </p>
        ) : (
          <div className="grid-2">
            {data.history.filter((h: any) => h.score >= 80).map((h: any, i: number) => (
              <div key={i} className="stat-card" style={{
                display: 'flex', alignItems: 'center', gap: 'var(--space-4)',
                borderColor: 'rgba(245, 158, 11, 0.2)',
              }}>
                <ScrollText size={24} style={{ color: '#f59e0b', flexShrink: 0 }} />
                <div>
                  <h4 style={{ fontSize: 14, fontWeight: 600, marginBottom: 2 }}>Certificate of Mastery</h4>
                  <p style={{ fontSize: 13, color: 'var(--text-tertiary)' }}>
                    {h.topic.name} — {h.score}%
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
