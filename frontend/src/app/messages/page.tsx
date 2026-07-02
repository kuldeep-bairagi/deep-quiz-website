'use client';

import { useState, useEffect, useRef } from 'react';
import { socialAPI } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';

export default function MessagesPage() {
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();
  const { toast } = useToast();
  
  const chatTarget = 'global-general'; // Hardcoded target ID for MVP // Assuming some ID
  const [messages, setMessages] = useState<any[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!authLoading && isAuthenticated) {
      loadMessages();
      // Setup polling
      const interval = setInterval(() => {
        loadMessages();
      }, 3000);
      return () => clearInterval(interval);
    }
  }, [chatTarget, isAuthenticated, authLoading]);

  async function loadMessages() {
    try {
      // In this demo, we'll assume chatTarget is a group ID for a global chat room
      const res = await socialAPI.getMessages(undefined, chatTarget);
      setMessages(res);
      // Auto scroll to bottom smoothly
      setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: 'smooth' }), 100);
    } catch (err) {
      console.error(err);
    }
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim()) return;

    try {
      // Send to the group chat
      await socialAPI.sendMessage(newMessage, undefined, chatTarget);
      setNewMessage('');
      loadMessages();
    } catch (err: any) {
      toast(err.message || 'Failed to send message', 'error');
    }
  };

  if (authLoading) return null;

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
            
      <main className="container" style={{ padding: 'var(--space-12) var(--space-4)', flex: 1, display: 'flex', flexDirection: 'column', height: 'calc(100vh - 64px)', maxWidth: 800 }}>
        
        <div className="card" style={{ display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden' }}>
          
          {/* Header */}
          <div style={{ padding: 'var(--space-6)', borderBottom: '1px solid var(--border-default)', background: 'var(--bg-surface-2)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexShrink: 0 }}>
            <div>
              <h2 style={{ fontSize: 20, fontWeight: 900 }}>Global Chat Room</h2>
              <p style={{ color: 'var(--text-tertiary)', fontSize: 12 }}>Real-time discussion area</p>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
              <span style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--success)' }}></span>
              <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-tertiary)', textTransform: 'uppercase', letterSpacing: '0.1em' }}>Live</span>
            </div>
          </div>

          {/* Messages */}
          <div style={{ flex: 1, overflowY: 'auto', padding: 'var(--space-6)', display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
            {messages.length === 0 ? (
              <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-tertiary)', fontSize: 14, fontWeight: 700 }}>
                No messages yet. Say hello!
              </div>
            ) : (
              messages.map(msg => {
                const isMe = msg.sender.id === user?.id;
                return (
                  <div 
                    key={msg.id} 
                    style={{ 
                      display: 'flex', flexDirection: 'column', maxWidth: '70%', 
                      alignSelf: isMe ? 'flex-end' : 'flex-start',
                      alignItems: isMe ? 'flex-end' : 'flex-start'
                    }}
                  >
                    {!isMe && (
                      <span style={{ fontSize: 12, color: 'var(--text-tertiary)', marginLeft: 8, marginBottom: 4 }}>{msg.sender.firstName}</span>
                    )}
                    <div 
                      style={{ 
                        padding: 'var(--space-3) var(--space-4)', 
                        borderRadius: 'var(--radius-xl)', 
                        fontSize: 14,
                        background: isMe ? 'var(--primary)' : 'var(--bg-surface-3)',
                        color: isMe ? '#fff' : 'var(--text-primary)',
                        borderBottomRightRadius: isMe ? 4 : 'var(--radius-xl)',
                        borderBottomLeftRadius: isMe ? 'var(--radius-xl)' : 4
                      }}
                    >
                      {msg.content}
                    </div>
                  </div>
                );
              })
            )}
            <div ref={bottomRef} />
          </div>

          {/* Input */}
          <div style={{ padding: 'var(--space-4)', background: 'var(--bg-surface-2)', borderTop: '1px solid var(--border-default)', flexShrink: 0 }}>
            <form onSubmit={handleSend} style={{ display: 'flex', gap: 'var(--space-2)' }}>
              <input 
                type="text" 
                value={newMessage}
                onChange={e => setNewMessage(e.target.value)}
                placeholder="Type a message..."
                className="input-field"
                style={{ flex: 1, margin: 0 }}
              />
              <button 
                type="submit"
                disabled={!newMessage.trim()}
                className="btn btn-primary"
                style={{ padding: 'var(--space-3) var(--space-6)' }}
              >
                Send
              </button>
            </form>
          </div>

        </div>
      </main>
    </div>
  );
}
