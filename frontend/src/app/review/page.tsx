'use client';

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { reviewAPI } from '@/lib/api';
import Navbar from '@/components/layout/Navbar';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';

export default function ReviewMistakesPage() {
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();
  const router = useRouter();
  const [mistakes, setMistakes] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [showAnswer, setShowAnswer] = useState(false);

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.push('/login');
    }
  }, [authLoading, isAuthenticated, router]);

  useEffect(() => {
    if (isAuthenticated) {
      reviewAPI.getMistakes()
        .then(res => {
          setMistakes(res);
          setIsLoading(false);
        })
        .catch(err => {
          console.error(err);
          setIsLoading(false);
        });
    }
  }, [isAuthenticated]);

  if (authLoading || isLoading) {
    return <div className="min-h-screen bg-[var(--bg-primary)] flex items-center justify-center text-white"><Navbar/>Loading...</div>;
  }

  if (mistakes.length === 0) {
    return (
      <div className="min-h-screen bg-[var(--bg-primary)] flex flex-col items-center justify-center text-white pt-24 px-6">
        <Navbar />
        <h2 className="text-4xl font-black mb-4">No Mistakes! 🎉</h2>
        <p className="text-[var(--text-secondary)]">You haven't made any mistakes yet. Keep taking quizzes!</p>
      </div>
    );
  }

  const mistake = mistakes[currentIndex];
  const question = mistake.question;
  const correctOption = question.options.find((o: any) => o.isCorrect);

  return (
    <div className="min-h-screen bg-[var(--bg-primary)] text-white pt-24 px-6 flex flex-col">
      <Navbar />
      <div className="max-w-3xl mx-auto w-full flex-1 flex flex-col justify-center pb-12">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold mb-2">Review Mistakes</h1>
          <p className="text-[var(--text-secondary)]">Flashcard {currentIndex + 1} of {mistakes.length}</p>
        </div>

        <motion.div 
          className="glass-panel p-8 md:p-12 rounded-3xl relative min-h-[400px] flex flex-col"
          layout
        >
          <div className="mb-8">
            <span className="px-3 py-1 bg-white/10 rounded-full text-xs font-bold uppercase tracking-wider mb-4 inline-block">
              {question.topic.name}
            </span>
            <h2 className="text-2xl md:text-3xl font-medium">{question.content}</h2>
          </div>

          <AnimatePresence mode="wait">
            {!showAnswer ? (
              <motion.div
                key="front"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex-1 flex flex-col justify-center"
              >
                <div className="p-4 border border-red-500/30 bg-red-500/10 rounded-xl mb-6">
                  <p className="text-sm text-red-400 font-bold mb-1">You Answered:</p>
                  <p>{mistake.chosenOption.content}</p>
                </div>
                <button 
                  onClick={() => setShowAnswer(true)}
                  className="w-full py-4 mt-auto rounded-xl font-bold bg-white/10 hover:bg-white/20 transition-colors"
                >
                  Reveal Correct Answer
                </button>
              </motion.div>
            ) : (
              <motion.div
                key="back"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex-1 flex flex-col"
              >
                <div className="p-4 border border-green-500/30 bg-green-500/10 rounded-xl mb-6">
                  <p className="text-sm text-green-400 font-bold mb-1">Correct Answer:</p>
                  <p className="text-xl font-medium">{correctOption?.content}</p>
                </div>

                <div className="mt-auto flex gap-4">
                  <button 
                    onClick={() => {
                      setShowAnswer(false);
                      setCurrentIndex((prev) => (prev > 0 ? prev - 1 : mistakes.length - 1));
                    }}
                    className="flex-1 py-4 rounded-xl font-bold bg-white/5 hover:bg-white/10 transition-colors"
                  >
                    Previous
                  </button>
                  <button 
                    onClick={() => {
                      setShowAnswer(false);
                      setCurrentIndex((prev) => (prev < mistakes.length - 1 ? prev + 1 : 0));
                    }}
                    className="flex-1 py-4 rounded-xl font-bold bg-[var(--accent-primary)] hover:opacity-90 transition-opacity"
                  >
                    Next Flashcard
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </div>
  );
}
