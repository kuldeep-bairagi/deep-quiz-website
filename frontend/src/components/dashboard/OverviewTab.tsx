'use client';

import { useRouter } from 'next/navigation';
import { useToast } from '@/context/ToastContext';
import { quizAPI, aiAPI } from '@/lib/api';
import { Search, Sparkles, Upload, FileText, BookOpen } from 'lucide-react';
import { useState } from 'react';

interface OverviewTabProps {
  data: any;
  categories: any[];
}

export default function OverviewTab({ data, categories }: OverviewTabProps) {
  const router = useRouter();
  const { toast } = useToast();

  const [categorySearch, setCategorySearch] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [newTopicName, setNewTopicName] = useState('');
  const [syllabusText, setSyllabusText] = useState('');
  const [isExtracting, setIsExtracting] = useState(false);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsExtracting(true);
    try {
      const res = await aiAPI.extractText(file);
      setSyllabusText(res.text || '');
      toast('Notes extracted successfully!', 'success');
    } catch (err: any) {
      toast(err.message || 'Failed to extract text', 'error');
    } finally {
      setIsExtracting(false);
    }
  };

  const handleGenerateQuiz = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTopicName.trim()) return;
    setIsGenerating(true);
    try {
      const res = await quizAPI.generate({
        topicName: newTopicName,
        questionCount: 5,
        difficulty: 3,
        syllabusText: syllabusText || undefined,
      });
      router.push(`/quiz/${res.topicId}`);
    } catch (err: any) {
      toast(err.message || 'Failed to generate quiz', 'error');
    } finally {
      setIsGenerating(false);
    }
  };

  const filteredCategories = categories.filter(c =>
    c.name.toLowerCase().includes(categorySearch.toLowerCase()) ||
    c.description?.toLowerCase().includes(categorySearch.toLowerCase())
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
      {/* Stat Cards */}
      <div className="grid-3">
        <div className="stat-card">
          <p className="stat-label">Total Score</p>
          <p className="stat-value">{data.totalScore}</p>
        </div>
        <div className="stat-card">
          <p className="stat-label">Quizzes Taken</p>
          <p className="stat-value">{data.quizzesTaken}</p>
        </div>
        <div className="stat-card">
          <p className="stat-label">Avg Score</p>
          <p className="stat-value" style={{ color: 'var(--success)' }}>{data.averageScore}%</p>
        </div>
      </div>

      {/* Action Cards */}
      <div className="grid-2">
        <div className="card" style={{ position: 'relative', overflow: 'hidden' }}>
          <Sparkles size={18} style={{ color: 'var(--accent)', marginBottom: 'var(--space-3)' }} />
          <h3 style={{ fontSize: 18, fontWeight: 600, marginBottom: 'var(--space-2)' }}>Daily Challenge</h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: 14, lineHeight: 1.6, marginBottom: 'var(--space-5)' }}>
            Solve today&apos;s global challenge and earn double points.
          </p>
          <button className="btn btn-secondary btn-sm">Start Challenge</button>
        </div>

        <div className="card" style={{ position: 'relative', overflow: 'hidden' }}>
          <BookOpen size={18} style={{ color: '#f59e0b', marginBottom: 'var(--space-3)' }} />
          <h3 style={{ fontSize: 18, fontWeight: 600, marginBottom: 'var(--space-2)' }}>Review Mistakes</h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: 14, lineHeight: 1.6, marginBottom: 'var(--space-5)' }}>
            Practice with spaced repetition using your previous incorrect answers.
          </p>
          <button
            className="btn btn-secondary btn-sm"
            onClick={async () => {
              try {
                const res = await quizAPI.getReviewTopic();
                router.push(`/quiz/${res.topicId}?mode=review`);
              } catch (err: any) {
                toast(err.message || 'No mistakes to review yet.', 'info');
              }
            }}
          >
            Practice Weaknesses
          </button>
        </div>
      </div>

      {/* AI Quiz Generator */}
      <div className="card">
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)', marginBottom: 'var(--space-4)' }}>
          <Sparkles size={18} style={{ color: 'var(--accent)' }} />
          <div>
            <h3 style={{ fontSize: 16, fontWeight: 600 }}>Generate AI Quiz</h3>
            <p style={{ fontSize: 13, color: 'var(--text-tertiary)' }}>Create a custom quiz from any topic or your notes</p>
          </div>
        </div>

        <form onSubmit={handleGenerateQuiz} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
          <div style={{ display: 'flex', gap: 'var(--space-3)', flexWrap: 'wrap' }}>
            <input
              type="text"
              value={newTopicName}
              onChange={(e) => setNewTopicName(e.target.value)}
              placeholder="e.g. Quantum Physics, History of Rome"
              className="input-field"
              style={{ flex: '1 1 280px' }}
            />
            <button type="submit" disabled={isGenerating || !newTopicName.trim()} className="btn btn-primary">
              {isGenerating ? 'Generating...' : 'Create Quiz'}
            </button>
          </div>

          <div className="input-group">
            <label>
              <Upload size={14} style={{ display: 'inline', verticalAlign: 'middle', marginRight: 6 }} />
              Syllabus PDF / Notes (Optional)
            </label>
            <input
              type="file"
              accept=".pdf"
              onChange={handleFileUpload}
              disabled={isExtracting}
              className="input-field"
              style={{ padding: '8px var(--space-3)' }}
            />
          </div>

          {syllabusText && (
            <div className="input-group">
              <label>
                <FileText size={14} style={{ display: 'inline', verticalAlign: 'middle', marginRight: 6 }} />
                Extracted Notes
              </label>
              <textarea
                value={syllabusText}
                onChange={(e) => setSyllabusText(e.target.value)}
                placeholder="Paste your notes here..."
                rows={4}
                className="input-field"
                style={{ resize: 'vertical', fontFamily: 'monospace', fontSize: 13, height: 'auto', padding: 'var(--space-3) var(--space-4)' }}
              />
            </div>
          )}
        </form>
      </div>

      {/* Explore Categories */}
      <div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 'var(--space-4)', flexWrap: 'wrap', gap: 'var(--space-3)' }}>
          <h3 style={{ fontSize: 18, fontWeight: 600 }}>Explore Categories</h3>
          <div style={{
            display: 'flex', alignItems: 'center',
            background: 'var(--bg-surface-1)', border: '1px solid var(--border-default)',
            borderRadius: 'var(--radius-full)', padding: '0 var(--space-3)',
            height: 36, width: 240,
          }}>
            <Search size={16} style={{ color: 'var(--text-tertiary)', marginRight: 'var(--space-2)', flexShrink: 0 }} />
            <input
              type="text"
              placeholder="Search categories..."
              value={categorySearch}
              onChange={(e) => setCategorySearch(e.target.value)}
              style={{ background: 'none', border: 'none', color: 'var(--text-primary)', outline: 'none', fontSize: 14, width: '100%' }}
            />
          </div>
        </div>

        <div className="grid-3">
          {filteredCategories.map((cat) => (
            <div
              key={cat.id}
              onClick={() => router.push(`/dashboard/categories/${cat.id}`)}
              className="card"
              style={{ cursor: 'pointer', display: 'flex', flexDirection: 'column' }}
            >
              <h4 style={{ fontSize: 16, fontWeight: 600, marginBottom: 'var(--space-1)' }}>{cat.name}</h4>
              <p style={{ color: 'var(--text-secondary)', fontSize: 13, lineHeight: 1.5, marginBottom: 'var(--space-4)', flex: 1 }}>
                {cat.description}
              </p>
              <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)', fontSize: 12, color: 'var(--text-tertiary)' }}>
                <span>{cat.quizCount} quizzes</span>
                <span>·</span>
                <span>{cat.totalPlays || 0} plays</span>
              </div>
            </div>
          ))}
          {filteredCategories.length === 0 && (
            <p style={{ color: 'var(--text-tertiary)', gridColumn: '1 / -1' }}>No categories found.</p>
          )}
        </div>
      </div>
    </div>
  );
}
