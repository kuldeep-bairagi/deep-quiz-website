'use client';

import { useState, useRef, useEffect } from 'react';
import { aiAPI } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import { Bot, Send, MoreHorizontal } from 'lucide-react';

export default function TutorChat() {
  const { user, isAuthenticated, isLoading } = useAuth();
  const router = useRouter();
  
  const [messages, setMessages] = useState<{role: 'user' | 'model', content: string}[]>([
    { role: 'model', content: "Hello! I'm your Personal AI Tutor powered by Gemini. What would you like to learn today?" }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.push('/login');
    }
  }, [isLoading, isAuthenticated, router]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!input.trim()) return;

    const userMessage = input.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: userMessage }]);
    setIsTyping(true);

    try {
      const res = await aiAPI.chatTutor(userMessage, messages.slice(1));
      setMessages(prev => [...prev, { role: 'model', content: res.reply }]);
    } catch (err: any) {
      setMessages(prev => [...prev, { role: 'model', content: "Sorry, I'm having trouble connecting right now. " + err.message }]);
    } finally {
      setIsTyping(false);
    }
  };

  if (isLoading || !user) return null;

  return (
    <div className="container" style={{ padding: 'var(--space-8) var(--space-4)', minHeight: 'calc(100vh - var(--nav-height))', display: 'flex', flexDirection: 'column' }}>
      <main style={{ flex: 1, maxWidth: 800, width: '100%', margin: '0 auto', display: 'flex', flexDirection: 'column', height: 'calc(100vh - var(--nav-height) - var(--space-16))' }}>
        
        {/* Header */}
        <div style={{ 
          background: 'var(--bg-surface-1)', border: '1px solid var(--border-default)', 
          padding: 'var(--space-4) var(--space-6)', borderTopLeftRadius: 'var(--radius-xl)', 
          borderTopRightRadius: 'var(--radius-xl)', display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          borderBottom: 'none'
        }}>
          <div>
            <h1 style={{ fontSize: 20, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
              <Bot size={24} style={{ color: 'var(--accent)' }} />
              Gemini AI Tutor
            </h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: 13, marginTop: 'var(--space-1)' }}>
              Ask questions, request explanations, or practice concepts.
            </p>
          </div>
          <div className="badge" style={{ background: 'var(--accent-light)', color: 'var(--accent)' }}>
            <div style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--accent)', marginRight: 6 }}></div>
            Online
          </div>
        </div>

        {/* Chat Area */}
        <div style={{ 
          flex: 1, overflowY: 'auto', padding: 'var(--space-6)', 
          background: 'var(--bg-surface-2)', borderLeft: '1px solid var(--border-default)', 
          borderRight: '1px solid var(--border-default)', display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' 
        }}>
          {messages.map((msg, i) => (
            <div key={i} style={{ display: 'flex', justifyContent: msg.role === 'user' ? 'flex-end' : 'flex-start' }}>
              <div style={{ 
                maxWidth: '85%', padding: 'var(--space-4) var(--space-5)', 
                borderRadius: 'var(--radius-lg)', 
                borderTopRightRadius: msg.role === 'user' ? 4 : 'var(--radius-lg)', 
                borderTopLeftRadius: msg.role === 'model' ? 4 : 'var(--radius-lg)', 
                background: msg.role === 'user' ? 'var(--accent)' : 'var(--bg-surface-1)',
                border: msg.role === 'user' ? 'none' : '1px solid var(--border-default)',
                color: msg.role === 'user' ? '#fff' : 'var(--text-primary)',
                boxShadow: msg.role === 'user' ? '0 4px 12px rgba(99, 102, 241, 0.2)' : '0 2px 8px rgba(0,0,0,0.05)'
              }}>
                {msg.role === 'model' && (
                  <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--accent)', marginBottom: 'var(--space-2)', display: 'flex', alignItems: 'center', gap: 6 }}>
                    <Bot size={14} /> AI Tutor
                  </div>
                )}
                <div style={{ fontSize: 15, lineHeight: 1.6, whiteSpace: 'pre-wrap' }}>{msg.content}</div>
              </div>
            </div>
          ))}
          
          {isTyping && (
             <div style={{ display: 'flex', justifyContent: 'flex-start' }}>
               <div style={{ 
                 background: 'var(--bg-surface-1)', border: '1px solid var(--border-default)',
                 borderRadius: 'var(--radius-lg)', borderTopLeftRadius: 4, 
                 padding: 'var(--space-4)', display: 'flex', alignItems: 'center', gap: 'var(--space-2)' 
               }}>
                 <MoreHorizontal size={20} style={{ color: 'var(--text-tertiary)', animation: 'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite' }} />
               </div>
             </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div style={{ 
          background: 'var(--bg-surface-1)', border: '1px solid var(--border-default)', 
          padding: 'var(--space-4)', borderBottomLeftRadius: 'var(--radius-xl)', 
          borderBottomRightRadius: 'var(--radius-xl)', borderTop: 'none'
        }}>
          <form onSubmit={handleSend} style={{ display: 'flex', gap: 'var(--space-3)' }}>
            <input 
              type="text"
              value={input}
              onChange={e => setInput(e.target.value)}
              placeholder="Ask the AI Tutor anything..."
              className="input-field"
              style={{ flex: 1, marginBottom: 0, borderRadius: 'var(--radius-full)', paddingLeft: 'var(--space-5)' }}
            />
            <button 
              type="submit" 
              disabled={isTyping || !input.trim()}
              className="btn btn-primary"
              style={{ borderRadius: 'var(--radius-full)', width: 48, height: 48, padding: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: (isTyping || !input.trim()) ? 0.5 : 1 }}
            >
              <Send size={18} style={{ marginLeft: 2 }} />
            </button>
          </form>
        </div>

      </main>
    </div>
  );
}
