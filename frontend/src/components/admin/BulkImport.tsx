import React, { useState, useEffect } from 'react';
import { adminAPI, quizAPI } from '@/lib/api';
import { Upload, FileJson, FileText, CheckCircle, AlertTriangle, XCircle, ChevronDown } from 'lucide-react';
import { useToast } from '@/context/ToastContext';

export default function BulkImport() {
  const { toast } = useToast();
  const [topics, setTopics] = useState<any[]>([]);
  const [selectedTopicId, setSelectedTopicId] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  const [results, setResults] = useState<any>(null);

  useEffect(() => {
    quizAPI.getTopics().then(setTopics).catch(console.error);
  }, []);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const droppedFile = e.dataTransfer.files[0];
      if (droppedFile.name.endsWith('.csv') || droppedFile.name.endsWith('.json')) {
        setFile(droppedFile);
        setResults(null);
      } else {
        toast('Only .csv and .json files are supported', 'error');
      }
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setFile(e.target.files[0]);
      setResults(null);
    }
  };

  const handleImport = async () => {
    if (!file || !selectedTopicId) return;
    setIsImporting(true);
    setResults(null);
    try {
      let res;
      if (file.name.endsWith('.csv')) {
        res = await adminAPI.importCsv(file, selectedTopicId);
      } else if (file.name.endsWith('.json')) {
        const text = await file.text();
        const payload = JSON.parse(text);
        res = await adminAPI.importJson(payload, selectedTopicId);
      }
      setResults(res);
      toast('Import processed successfully', 'success');
      setFile(null); // Clear file after successful import
    } catch (err: any) {
      toast(err.message || 'Import failed', 'error');
    } finally {
      setIsImporting(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-8)' }}>
      <div className="card" style={{ padding: 'var(--space-8)' }}>
        <h2 style={{ fontSize: 24, fontWeight: 700, marginBottom: 'var(--space-6)' }}>Bulk Import Questions</h2>
        
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: 'var(--space-8)' }}>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
            <div>
              <label style={{ display: 'block', fontSize: 14, fontWeight: 700, color: 'var(--text-tertiary)', marginBottom: 'var(--space-2)' }}>Target Topic</label>
              <div style={{ position: 'relative' }}>
                <select 
                  style={{ 
                    width: '100%', appearance: 'none', background: 'var(--bg-surface-2)', 
                    border: '1px solid var(--border-default)', borderRadius: 'var(--radius-lg)', 
                    padding: 'var(--space-3) var(--space-4)', color: 'var(--text-primary)', 
                    outline: 'none', fontSize: 16
                  }}
                  value={selectedTopicId}
                  onChange={e => setSelectedTopicId(e.target.value)}
                >
                  <option value="">Select a topic...</option>
                  {topics.map(t => (
                    <option key={t.id} value={t.id}>{t.name} ({t.category?.name || 'No Category'})</option>
                  ))}
                </select>
                <ChevronDown style={{ position: 'absolute', right: 16, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-tertiary)', pointerEvents: 'none' }} size={18} />
              </div>
            </div>

            <div 
              style={{ 
                border: isDragging ? '2px dashed var(--primary)' : '2px dashed var(--border-default)', 
                borderRadius: 'var(--radius-xl)', padding: 'var(--space-12)', textAlign: 'center', 
                transition: 'all 0.2s', background: isDragging ? 'rgba(99, 102, 241, 0.1)' : 'var(--bg-surface-2)' 
              }}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
            >
              <Upload style={{ margin: '0 auto var(--space-4) auto', color: isDragging ? 'var(--primary)' : 'var(--text-tertiary)' }} size={48} />
              {file ? (
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 'var(--space-3)', fontSize: 18, fontWeight: 600, color: 'var(--success)' }}>
                  {file.name.endsWith('.json') ? <FileJson size={24} /> : <FileText size={24} />}
                  {file.name}
                </div>
              ) : (
                <>
                  <p style={{ fontSize: 18, fontWeight: 600, marginBottom: 'var(--space-2)' }}>Drag & Drop your file here</p>
                  <p style={{ color: 'var(--text-secondary)', fontSize: 14, marginBottom: 'var(--space-6)' }}>Supports .csv and .json</p>
                  <label className="btn btn-secondary cursor-pointer" style={{ display: 'inline-block' }}>
                    Browse Files
                    <input type="file" accept=".csv,.json" style={{ display: 'none' }} onChange={handleFileSelect} />
                  </label>
                </>
              )}
            </div>

            <button 
              className="btn btn-primary"
              style={{ width: '100%', padding: 'var(--space-4)', fontSize: 18 }}
              disabled={!file || !selectedTopicId || isImporting}
              onClick={handleImport}
            >
              {isImporting ? 'Processing Import...' : 'Start Import'}
            </button>
          </div>

          {/* Results Panel */}
          <div style={{ background: 'var(--bg-surface-2)', border: '1px solid var(--border-default)', borderRadius: 'var(--radius-xl)', padding: 'var(--space-6)', display: 'flex', flexDirection: 'column', height: '100%' }}>
            <h3 style={{ fontSize: 20, fontWeight: 700, marginBottom: 'var(--space-6)' }}>Import Results</h3>
            
            {!results ? (
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: 'var(--text-tertiary)', textAlign: 'center', minHeight: 200 }}>
                <FileText size={48} style={{ marginBottom: 'var(--space-4)', opacity: 0.5 }} />
                <p>Upload a file to see processing results here.</p>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)', flex: 1, overflowY: 'auto', paddingRight: 'var(--space-2)', maxHeight: 400 }}>
                
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 'var(--space-4)' }}>
                  <div style={{ background: 'rgba(34, 197, 94, 0.1)', border: '1px solid rgba(34, 197, 94, 0.2)', padding: 'var(--space-4)', borderRadius: 'var(--radius-lg)', textAlign: 'center' }}>
                    <CheckCircle style={{ color: 'var(--success)', margin: '0 auto var(--space-2) auto' }} size={24} />
                    <div style={{ fontSize: 24, fontWeight: 900, color: 'var(--success)' }}>{results.importedRows}</div>
                    <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--success)', opacity: 0.8, textTransform: 'uppercase' }}>Imported</div>
                  </div>
                  <div style={{ background: 'rgba(234, 179, 8, 0.1)', border: '1px solid rgba(234, 179, 8, 0.2)', padding: 'var(--space-4)', borderRadius: 'var(--radius-lg)', textAlign: 'center' }}>
                    <AlertTriangle style={{ color: '#eab308', margin: '0 auto var(--space-2) auto' }} size={24} />
                    <div style={{ fontSize: 24, fontWeight: 900, color: '#eab308' }}>{results.duplicateRows}</div>
                    <div style={{ fontSize: 12, fontWeight: 700, color: '#eab308', opacity: 0.8, textTransform: 'uppercase' }}>Duplicates</div>
                  </div>
                  <div style={{ background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.2)', padding: 'var(--space-4)', borderRadius: 'var(--radius-lg)', textAlign: 'center' }}>
                    <XCircle style={{ color: 'var(--error)', margin: '0 auto var(--space-2) auto' }} size={24} />
                    <div style={{ fontSize: 24, fontWeight: 900, color: 'var(--error)' }}>{results.invalidRows}</div>
                    <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--error)', opacity: 0.8, textTransform: 'uppercase' }}>Invalid</div>
                  </div>
                </div>

                {results.validation?.invalid?.length > 0 && (
                  <div>
                    <h4 style={{ fontWeight: 700, color: '#f87171', marginBottom: 'var(--space-3)', display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
                      <XCircle size={16} /> Validation Errors
                    </h4>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
                      {results.validation.invalid.map((inv: any, i: number) => (
                        <div key={i} style={{ background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.2)', padding: 'var(--space-3)', borderRadius: 'var(--radius-md)', fontSize: 14 }}>
                          <span style={{ fontWeight: 700, color: '#fca5a5', marginRight: 8 }}>Row {inv.row}:</span> 
                          {inv.message}
                          {inv.content && <p style={{ marginTop: 4, color: 'rgba(254, 202, 202, 0.7)', fontSize: 12, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>"{inv.content}"</p>}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {results.validation?.duplicates?.length > 0 && (
                  <div>
                    <h4 style={{ fontWeight: 700, color: '#facc15', marginBottom: 'var(--space-3)', display: 'flex', alignItems: 'center', gap: 'var(--space-2)', marginTop: 'var(--space-6)' }}>
                      <AlertTriangle size={16} /> Skipped Duplicates
                    </h4>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
                      {results.validation.duplicates.map((dup: any, i: number) => (
                        <div key={i} style={{ background: 'rgba(234, 179, 8, 0.1)', border: '1px solid rgba(234, 179, 8, 0.2)', padding: 'var(--space-3)', borderRadius: 'var(--radius-md)', fontSize: 14 }}>
                          <span style={{ fontWeight: 700, color: '#fde047', marginRight: 8 }}>Row {dup.row}:</span> 
                          {dup.message}
                          {dup.content && <p style={{ marginTop: 4, color: 'rgba(253, 224, 71, 0.7)', fontSize: 12, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>"{dup.content}"</p>}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

              </div>
            )}
          </div>

        </div>
      </div>
    </div>
  );
}
