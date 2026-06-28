'use client';

import { useState, useEffect } from 'react';
import { aiAPI, quizAPI } from '@/lib/api';
import Navbar from '@/components/layout/Navbar';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';

export default function StudyHub() {
  const { user, isAuthenticated, isLoading } = useAuth();
  const router = useRouter();
  
  const [analysis, setAnalysis] = useState<any>(null);
  const [studyPlan, setStudyPlan] = useState<any>(null);
  const [topics, setTopics] = useState<any[]>([]);
  
  const [isGeneratingPlan, setIsGeneratingPlan] = useState(false);
  const [isGeneratingFlashcards, setIsGeneratingFlashcards] = useState(false);
  
  const [activeFlashcards, setActiveFlashcards] = useState<any[]>([]);
  const [flashcardIndex, setFlashcardIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  
  const [activeTab, setActiveTab] = useState<'analysis' | 'plan' | 'flashcards'>('analysis');

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.push('/login');
      return;
    }
    if (user) {
      loadData();
    }
  }, [isLoading, isAuthenticated, user]);

  const loadData = async () => {
    try {
      const aRes = await aiAPI.getAnalysis(user!.id);
      setAnalysis(aRes);
      
      const tRes = await quizAPI.getTopics();
      setTopics(tRes);
    } catch (err) {
      console.error(err);
    }
  };

  const handleGeneratePlan = async () => {
    setIsGeneratingPlan(true);
    try {
      const res = await aiAPI.generateStudyPlan();
      setStudyPlan(res);
      setActiveTab('plan');
    } catch (err: any) {
      alert(err.message);
    } finally {
      setIsGeneratingPlan(false);
    }
  };

  const handleGenerateFlashcards = async (topicId: string) => {
    setIsGeneratingFlashcards(true);
    try {
      const cards = await aiAPI.generateFlashcards(topicId);
      setActiveFlashcards(cards);
      setFlashcardIndex(0);
      setIsFlipped(false);
      setActiveTab('flashcards');
    } catch (err: any) {
      alert(err.message);
    } finally {
      setIsGeneratingFlashcards(false);
    }
  };

  if (isLoading || !user) return null;

  return (
    <div className="min-h-screen bg-[var(--bg-primary)] text-white font-sans">
      <Navbar />
      
      <main className="max-w-6xl mx-auto px-6 pt-24 pb-12">
        <div className="flex flex-col md:flex-row items-start justify-between gap-8 mb-12">
          <div>
            <h1 className="text-4xl font-black bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-blue-500 mb-2">
              AI Study Hub
            </h1>
            <p className="text-white/60 text-lg">Personalized learning paths driven by Gemini AI.</p>
          </div>
          
          <div className="flex gap-4 bg-white/5 p-2 rounded-xl border border-white/10">
            <button onClick={() => setActiveTab('analysis')} className={`px-6 py-2 rounded-lg font-bold transition-all ${activeTab === 'analysis' ? 'bg-purple-500 text-white' : 'hover:bg-white/10'}`}>Analysis</button>
            <button onClick={() => setActiveTab('plan')} className={`px-6 py-2 rounded-lg font-bold transition-all ${activeTab === 'plan' ? 'bg-purple-500 text-white' : 'hover:bg-white/10'}`}>Study Plan</button>
            <button onClick={() => setActiveTab('flashcards')} className={`px-6 py-2 rounded-lg font-bold transition-all ${activeTab === 'flashcards' ? 'bg-purple-500 text-white' : 'hover:bg-white/10'}`}>Flashcards</button>
          </div>
        </div>

        <AnimatePresence mode="wait">
          
          {/* ANALYSIS TAB */}
          {activeTab === 'analysis' && (
            <motion.div key="analysis" initial={{opacity:0, y:20}} animate={{opacity:1, y:0}} exit={{opacity:0}}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                
                {/* Weak Topics */}
                <div className="bg-white/5 border border-white/10 p-8 rounded-3xl">
                  <h3 className="text-2xl font-bold mb-6 flex items-center gap-3">📉 Weak Topic Detection</h3>
                  {analysis?.mistakesByTopic && Object.keys(analysis.mistakesByTopic).length > 0 ? (
                    <div className="space-y-4">
                      {Object.entries(analysis.mistakesByTopic).map(([topic, count]: any) => (
                        <div key={topic}>
                          <div className="flex justify-between text-sm font-bold mb-1">
                            <span>{topic}</span>
                            <span className="text-red-400">{count} mistakes</span>
                          </div>
                          <div className="h-2 w-full bg-white/10 rounded-full overflow-hidden">
                            <div className="h-full bg-red-500" style={{ width: `${Math.min((count/10)*100, 100)}%` }}></div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-white/50 text-center py-8">Take more quizzes to generate weakness data!</p>
                  )}
                </div>

                {/* AI Performance Analysis */}
                <div className="bg-gradient-to-br from-purple-900/40 to-blue-900/40 border border-purple-500/30 p-8 rounded-3xl flex flex-col">
                  <h3 className="text-2xl font-bold mb-6 flex items-center gap-3">🧠 Gemini Analysis</h3>
                  <div className="flex-1 text-white/80 leading-relaxed mb-8">
                    {analysis ? analysis.analysis : 'Loading AI analysis...'}
                  </div>
                  <button 
                    onClick={handleGeneratePlan}
                    disabled={isGeneratingPlan}
                    className="w-full py-4 bg-[var(--accent-primary)] hover:bg-[var(--accent-secondary)] rounded-xl font-bold text-lg disabled:opacity-50 transition-colors"
                  >
                    {isGeneratingPlan ? 'Generating 7-Day Plan...' : 'Generate Personalized Study Plan'}
                  </button>
                </div>
              </div>
            </motion.div>
          )}

          {/* STUDY PLAN TAB */}
          {activeTab === 'plan' && (
            <motion.div key="plan" initial={{opacity:0, y:20}} animate={{opacity:1, y:0}} exit={{opacity:0}}>
              {!studyPlan ? (
                <div className="text-center py-20 bg-white/5 border border-white/10 rounded-3xl">
                  <h3 className="text-2xl font-bold mb-4">No Active Study Plan</h3>
                  <p className="text-white/50 mb-8">Generate a plan from the Analysis tab.</p>
                  <button onClick={() => setActiveTab('analysis')} className="px-8 py-3 bg-purple-500 rounded-xl font-bold">Go to Analysis</button>
                </div>
              ) : (
                <div className="space-y-6">
                  <h2 className="text-2xl font-bold">Your 7-Day AI Study Timeline</h2>
                  <div className="grid gap-4">
                    {studyPlan.content.map((day: any, i: number) => (
                      <div key={i} className="bg-white/5 border border-white/10 p-6 rounded-2xl flex gap-6 hover:bg-white/10 transition-colors">
                        <div className="bg-purple-500/20 text-purple-400 w-16 h-16 rounded-xl flex flex-col items-center justify-center shrink-0">
                          <span className="text-xs font-bold uppercase tracking-widest">Day</span>
                          <span className="text-2xl font-black">{day.day}</span>
                        </div>
                        <div>
                          <h4 className="text-xl font-bold mb-2 text-white">{day.topic}</h4>
                          <ul className="list-disc list-inside text-white/60 space-y-1">
                            {day.activities.map((act: string, j: number) => (
                              <li key={j}>{act}</li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </motion.div>
          )}

          {/* FLASHCARDS TAB */}
          {activeTab === 'flashcards' && (
            <motion.div key="flashcards" initial={{opacity:0, y:20}} animate={{opacity:1, y:0}} exit={{opacity:0}}>
              {activeFlashcards.length === 0 ? (
                <div className="text-center py-20 bg-white/5 border border-white/10 rounded-3xl">
                  <h3 className="text-2xl font-bold mb-8">Generate AI Flashcards</h3>
                  <div className="max-w-md mx-auto grid gap-4">
                    {topics.map(t => (
                      <button 
                        key={t.id}
                        onClick={() => handleGenerateFlashcards(t.id)}
                        disabled={isGeneratingFlashcards}
                        className="p-4 bg-white/10 hover:bg-purple-500 rounded-xl font-bold transition-colors text-left flex justify-between items-center"
                      >
                        {t.name}
                        <span>&rarr;</span>
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="flex flex-col items-center">
                  <div className="mb-8 flex justify-between w-full max-w-2xl items-center">
                    <span className="font-bold text-white/50">Card {flashcardIndex + 1} of {activeFlashcards.length}</span>
                    <button onClick={() => setActiveFlashcards([])} className="px-4 py-2 bg-white/10 rounded-lg text-sm font-bold">Choose Topic</button>
                  </div>
                  
                  {/* Flip Card UI */}
                  <div className="w-full max-w-2xl h-96 relative perspective-1000 cursor-pointer" onClick={() => setIsFlipped(!isFlipped)}>
                    <motion.div 
                      className="w-full h-full preserve-3d relative transition-all duration-500 ease-in-out"
                      animate={{ rotateY: isFlipped ? 180 : 0 }}
                    >
                      {/* Front */}
                      <div className="absolute inset-0 backface-hidden bg-gradient-to-br from-blue-600 to-purple-600 rounded-3xl p-12 flex items-center justify-center text-center shadow-2xl">
                        <h2 className="text-3xl md:text-4xl font-black leading-tight">
                          {activeFlashcards[flashcardIndex].front}
                        </h2>
                        <div className="absolute bottom-6 text-white/50 text-sm font-bold tracking-widest uppercase">Click to flip</div>
                      </div>
                      
                      {/* Back */}
                      <div className="absolute inset-0 backface-hidden bg-white text-black rounded-3xl p-12 flex items-center justify-center text-center shadow-2xl" style={{ transform: 'rotateY(180deg)' }}>
                        <p className="text-2xl font-medium leading-relaxed">
                          {activeFlashcards[flashcardIndex].back}
                        </p>
                      </div>
                    </motion.div>
                  </div>

                  <div className="flex gap-4 mt-12">
                    <button 
                      onClick={() => { setFlashcardIndex(prev => Math.max(0, prev - 1)); setIsFlipped(false); }}
                      disabled={flashcardIndex === 0}
                      className="px-8 py-4 bg-white/10 hover:bg-white/20 rounded-xl font-bold disabled:opacity-30"
                    >
                      &larr; Previous
                    </button>
                    <button 
                      onClick={() => { setFlashcardIndex(prev => Math.min(activeFlashcards.length - 1, prev + 1)); setIsFlipped(false); }}
                      disabled={flashcardIndex === activeFlashcards.length - 1}
                      className="px-8 py-4 bg-[var(--accent-primary)] hover:bg-[var(--accent-secondary)] rounded-xl font-bold disabled:opacity-30"
                    >
                      Next &rarr;
                    </button>
                  </div>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
