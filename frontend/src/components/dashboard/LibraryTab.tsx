'use client';

import { History, Bookmark } from 'lucide-react';

interface LibraryTabProps {
  data: any;
}

export default function LibraryTab({ data }: LibraryTabProps) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
      {/* Quiz History */}
      <div className="card">
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)', marginBottom: 'var(--space-6)' }}>
          <History size={18} style={{ color: 'var(--accent)' }} />
          <h3 style={{ fontSize: 16, fontWeight: 600 }}>Quiz History</h3>
        </div>

        {data.history.length === 0 ? (
          <p style={{ color: 'var(--text-tertiary)', fontSize: 14 }}>No quizzes taken yet.</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
            {data.history.map((session: any, i: number) => (
              <div key={i} style={{
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                padding: 'var(--space-4)',
                borderRadius: 'var(--radius-md)',
                background: 'var(--bg-surface-1)',
                border: '1px solid var(--border-subtle)',
              }}>
                <div>
                  <h4 style={{ fontSize: 14, fontWeight: 600, marginBottom: 2 }}>{session.topic.name}</h4>
                  <p style={{ fontSize: 13, color: 'var(--text-tertiary)' }}>
                    {new Date(session.completedAt).toLocaleDateString()}
                  </p>
                </div>
                <span style={{
                  fontSize: 18, fontWeight: 700,
                  color: session.score >= 80 ? 'var(--success)' : session.score >= 50 ? '#f59e0b' : 'var(--error)',
                }}>
                  {session.score}%
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Bookmarks */}
      <div className="card">
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)', marginBottom: 'var(--space-6)' }}>
          <Bookmark size={18} style={{ color: 'var(--accent)' }} />
          <h3 style={{ fontSize: 16, fontWeight: 600 }}>Bookmarks</h3>
        </div>

        {data.bookmarks.length === 0 ? (
          <p style={{ color: 'var(--text-tertiary)', fontSize: 14 }}>No saved questions.</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
            {data.bookmarks.map((bm: any, i: number) => (
              <div key={i} style={{
                padding: 'var(--space-4)',
                borderRadius: 'var(--radius-md)',
                background: 'var(--bg-surface-1)',
                border: '1px solid var(--border-subtle)',
              }}>
                <span style={{
                  fontSize: 11, color: 'var(--accent)', fontWeight: 600,
                  textTransform: 'uppercase', letterSpacing: '0.05em',
                  marginBottom: 'var(--space-2)', display: 'block',
                }}>
                  {bm.question.topic.name}
                </span>
                <p style={{ fontSize: 14, color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                  {bm.question.content}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
