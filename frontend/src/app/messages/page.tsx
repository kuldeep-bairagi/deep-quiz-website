'use client';

import { useState, useEffect, useRef } from 'react';
import Navbar from '@/components/layout/Navbar';
import { socialAPI } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { motion } from 'framer-motion';

export default function MessagesPage() {
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();
  
  // Hardcoded target ID for MVP (e.g. talking to a global bot or specific group)
  // In a full app, there would be a sidebar of active chats.
  const [chatTarget, setChatTarget] = useState<string>('global-chat-123'); // Assuming some ID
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

  const loadMessages = async () => {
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
    } catch (err) {
      alert('Failed to send message');
    }
  };

  if (authLoading) return null;

  return (
    <div className="min-h-screen bg-[var(--bg-primary)] text-white font-sans flex flex-col">
      <Navbar />
      
      <main className="flex-1 max-w-4xl mx-auto w-full px-6 pt-24 pb-12 flex flex-col h-[calc(100vh-64px)]">
        
        <div className="bg-black/20 border border-white/10 rounded-3xl flex flex-col h-full overflow-hidden">
          
          {/* Header */}
          <div className="p-6 border-b border-white/10 bg-white/5 flex items-center justify-between shrink-0">
            <div>
              <h2 className="text-xl font-black">Global Chat Room</h2>
              <p className="text-white/50 text-xs">Real-time discussion area</p>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
              <span className="text-xs font-bold text-white/50 uppercase tracking-widest">Live</span>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-6 space-y-4">
            {messages.length === 0 ? (
              <div className="h-full flex items-center justify-center text-white/30 text-sm font-bold">
                No messages yet. Say hello!
              </div>
            ) : (
              messages.map(msg => {
                const isMe = msg.sender.id === user?.id;
                return (
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    key={msg.id} 
                    className={`flex flex-col max-w-[70%] ${isMe ? 'ml-auto items-end' : 'mr-auto items-start'}`}
                  >
                    {!isMe && (
                      <span className="text-xs text-white/30 ml-2 mb-1">{msg.sender.firstName}</span>
                    )}
                    <div 
                      className={`px-4 py-3 rounded-2xl text-sm ${
                        isMe 
                          ? 'bg-blue-600 text-white rounded-br-sm' 
                          : 'bg-white/10 text-white/90 rounded-bl-sm'
                      }`}
                    >
                      {msg.content}
                    </div>
                  </motion.div>
                );
              })
            )}
            <div ref={bottomRef} />
          </div>

          {/* Input */}
          <div className="p-4 bg-white/5 border-t border-white/10 shrink-0">
            <form onSubmit={handleSend} className="flex gap-2">
              <input 
                type="text" 
                value={newMessage}
                onChange={e => setNewMessage(e.target.value)}
                placeholder="Type a message..."
                className="flex-1 bg-black/30 border border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-blue-500 transition-colors"
              />
              <button 
                type="submit"
                disabled={!newMessage.trim()}
                className="px-6 py-3 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 disabled:hover:bg-blue-600 rounded-xl font-bold text-sm transition-colors"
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
