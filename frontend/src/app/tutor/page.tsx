'use client';

import { useState, useRef, useEffect } from 'react';
import { aiAPI } from '@/lib/api';
import Navbar from '@/components/layout/Navbar';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';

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
      const res = await aiAPI.chatTutor(userMessage, messages.slice(1)); // Exclude the hardcoded first greeting from history
      setMessages(prev => [...prev, { role: 'model', content: res.reply }]);
    } catch (err: any) {
      setMessages(prev => [...prev, { role: 'model', content: "Sorry, I'm having trouble connecting right now. " + err.message }]);
    } finally {
      setIsTyping(false);
    }
  };

  if (isLoading || !user) return null;

  return (
    <div className="min-h-screen bg-[var(--bg-primary)] text-white font-sans flex flex-col">
      <Navbar />
      
      <main className="flex-1 max-w-4xl w-full mx-auto p-4 flex flex-col mt-20 h-[calc(100vh-5rem)]">
        
        {/* Header */}
        <div className="bg-white/5 border border-white/10 p-6 rounded-t-2xl backdrop-blur flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-black bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-purple-400 flex items-center gap-2">
              🤖 Gemini AI Tutor
            </h1>
            <p className="text-white/50 text-sm mt-1">Ask questions, request explanations, or practice concepts.</p>
          </div>
          <div className="text-xs font-bold px-3 py-1 bg-[var(--accent-primary)]/20 text-[var(--accent-primary)] rounded-full">
            Online
          </div>
        </div>

        {/* Chat Area */}
        <div className="flex-1 overflow-y-auto p-6 bg-black/20 border-x border-white/10 space-y-6">
          {messages.map((msg, i) => (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              key={i} 
              className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div className={`max-w-[80%] rounded-2xl p-4 ${msg.role === 'user' ? 'bg-gradient-to-r from-blue-600 to-blue-700 rounded-tr-sm' : 'bg-white/10 rounded-tl-sm'}`}>
                {msg.role === 'model' && <div className="text-xs font-bold text-blue-400 mb-1">AI Tutor</div>}
                <div className="text-sm md:text-base leading-relaxed whitespace-pre-wrap">{msg.content}</div>
              </div>
            </motion.div>
          ))}
          {isTyping && (
             <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex justify-start">
               <div className="bg-white/10 rounded-2xl rounded-tl-sm p-4 flex gap-1">
                 <div className="w-2 h-2 bg-white/50 rounded-full animate-bounce" />
                 <div className="w-2 h-2 bg-white/50 rounded-full animate-bounce" style={{animationDelay: '0.2s'}} />
                 <div className="w-2 h-2 bg-white/50 rounded-full animate-bounce" style={{animationDelay: '0.4s'}} />
               </div>
             </motion.div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div className="bg-white/5 border border-white/10 p-4 rounded-b-2xl backdrop-blur">
          <form onSubmit={handleSend} className="flex gap-4">
            <input 
              type="text"
              value={input}
              onChange={e => setInput(e.target.value)}
              placeholder="Ask the AI Tutor anything..."
              className="flex-1 bg-black/50 border border-white/10 rounded-xl px-4 py-3 text-white outline-none focus:border-[var(--accent-primary)] transition-colors"
            />
            <button 
              type="submit" 
              disabled={isTyping || !input.trim()}
              className="px-8 py-3 bg-[var(--accent-primary)] hover:bg-[var(--accent-secondary)] rounded-xl font-bold transition-colors disabled:opacity-50"
            >
              Send
            </button>
          </form>
        </div>

      </main>
    </div>
  );
}
