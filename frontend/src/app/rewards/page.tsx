'use client';

import { useState, useEffect } from 'react';
import { gamificationAPI, userAPI } from '@/lib/api';
import Navbar from '@/components/layout/Navbar';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';

export default function RewardsCenter() {
  const { user, isAuthenticated, isLoading } = useAuth();
  const router = useRouter();
  
  const [activeTab, setActiveTab] = useState<'streak' | 'spin' | 'battlepass'>('spin');
  const [stats, setStats] = useState<any>(null);
  
  const [streakData, setStreakData] = useState<any>(null);
  const [battlePass, setBattlePass] = useState<any>(null);
  
  const [spinResult, setSpinResult] = useState<any>(null);
  const [isSpinning, setIsSpinning] = useState(false);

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
      const db = await userAPI.getDashboard(user!.id);
      setStats(db);
      
      const bp = await gamificationAPI.getBattlePass();
      setBattlePass(bp);
    } catch (err) {
      console.error(err);
    }
  };

  const handleClaimStreak = async () => {
    try {
      const res = await gamificationAPI.processStreak();
      setStreakData(res);
      alert(`Streak active! ${res.streak} days. You earned ${res.coinsAwarded} coins.`);
      loadData(); // refresh coins
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleSpin = async () => {
    if (stats?.coins < 100) return alert('Not enough coins!');
    setIsSpinning(true);
    setSpinResult(null);
    
    try {
      const res = await gamificationAPI.spinWheel();
      // fake delay for animation
      setTimeout(() => {
        setSpinResult(res.reward);
        setIsSpinning(false);
        loadData(); // refresh coins
      }, 3000);
    } catch (err: any) {
      alert(err.message);
      setIsSpinning(false);
    }
  };

  if (isLoading || !user) return null;

  return (
    <div className="min-h-screen bg-[var(--bg-primary)] text-white font-sans">
      <Navbar />
      
      <main className="max-w-6xl mx-auto px-6 pt-24 pb-12">
        <div className="flex flex-col md:flex-row items-start justify-between gap-8 mb-12">
          <div>
            <h1 className="text-4xl font-black bg-clip-text text-transparent bg-gradient-to-r from-yellow-400 to-orange-500 mb-2">
              Reward Center
            </h1>
            <p className="text-white/60 text-lg">Claim daily streaks, spin the wheel, and unlock battle pass tiers!</p>
          </div>
          
          <div className="flex gap-4 bg-white/5 p-2 rounded-xl border border-white/10">
            <button onClick={() => setActiveTab('spin')} className={`px-6 py-2 rounded-lg font-bold transition-all ${activeTab === 'spin' ? 'bg-orange-500 text-white' : 'hover:bg-white/10'}`}>🎡 Spin Wheel</button>
            <button onClick={() => setActiveTab('streak')} className={`px-6 py-2 rounded-lg font-bold transition-all ${activeTab === 'streak' ? 'bg-orange-500 text-white' : 'hover:bg-white/10'}`}>🔥 Daily Streak</button>
            <button onClick={() => setActiveTab('battlepass')} className={`px-6 py-2 rounded-lg font-bold transition-all ${activeTab === 'battlepass' ? 'bg-orange-500 text-white' : 'hover:bg-white/10'}`}>🛡️ Battle Pass</button>
          </div>
        </div>

        <AnimatePresence mode="wait">
          
          {/* SPIN WHEEL */}
          {activeTab === 'spin' && (
            <motion.div key="spin" initial={{opacity:0, y:20}} animate={{opacity:1, y:0}} exit={{opacity:0}} className="flex flex-col items-center py-12">
              <div className="bg-white/5 border border-white/10 p-12 rounded-[3rem] flex flex-col items-center w-full max-w-2xl relative overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-yellow-500/10 to-purple-500/10 pointer-events-none" />
                
                <h2 className="text-3xl font-black mb-8 text-center z-10">Fortune Wheel</h2>
                
                {/* The "Wheel" */}
                <motion.div 
                  className="w-64 h-64 rounded-full border-8 border-white/20 mb-8 relative flex items-center justify-center overflow-hidden z-10 bg-black/50"
                  animate={isSpinning ? { rotate: 360 * 5 } : { rotate: 0 }}
                  transition={{ duration: 3, ease: "easeOut" }}
                >
                  <div className="absolute w-full h-1 bg-white/20 rotate-0"></div>
                  <div className="absolute w-full h-1 bg-white/20 rotate-45"></div>
                  <div className="absolute w-full h-1 bg-white/20 rotate-90"></div>
                  <div className="absolute w-full h-1 bg-white/20 rotate-135"></div>
                  <div className="text-4xl font-black text-white/50 z-20">?</div>
                </motion.div>
                
                <div className="z-10 text-center mb-8">
                  <button 
                    onClick={handleSpin}
                    disabled={isSpinning || stats?.coins < 100}
                    className="px-12 py-4 bg-gradient-to-r from-yellow-500 to-orange-500 rounded-full font-black text-xl hover:scale-105 transition-transform disabled:opacity-50 disabled:scale-100 shadow-[0_0_30px_rgba(234,179,8,0.3)]"
                  >
                    {isSpinning ? 'SPINNING...' : 'SPIN FOR 100 🪙'}
                  </button>
                  <p className="text-white/50 text-sm mt-4 font-bold">Your Balance: {stats?.coins || 0} Coins</p>
                </div>

                {spinResult && !isSpinning && (
                  <motion.div initial={{scale:0}} animate={{scale:1}} className="z-10 bg-green-500/20 text-green-400 px-8 py-4 rounded-xl border border-green-500/50 font-black text-2xl text-center">
                    🎉 YOU WON: {spinResult.label}! 🎉
                  </motion.div>
                )}
              </div>
            </motion.div>
          )}

          {/* DAILY STREAK */}
          {activeTab === 'streak' && (
            <motion.div key="streak" initial={{opacity:0, y:20}} animate={{opacity:1, y:0}} exit={{opacity:0}} className="grid md:grid-cols-2 gap-8">
              <div className="bg-gradient-to-br from-orange-500/20 to-red-500/20 border border-orange-500/30 p-8 rounded-3xl flex flex-col items-center justify-center text-center">
                <div className="text-8xl mb-6">🔥</div>
                <h3 className="text-3xl font-black mb-2">Current Streak</h3>
                <div className="text-6xl font-black text-orange-400 mb-8">{stats?.streakCount || 0} Days</div>
                <button 
                  onClick={handleClaimStreak}
                  className="w-full py-4 bg-orange-500 hover:bg-orange-600 rounded-xl font-bold text-lg transition-colors"
                >
                  Claim Daily Login Bonus
                </button>
              </div>
              
              <div className="bg-white/5 border border-white/10 p-8 rounded-3xl">
                <h3 className="text-2xl font-bold mb-6">Streak Rewards</h3>
                <ul className="space-y-4">
                  <li className="flex justify-between items-center bg-white/5 p-4 rounded-xl">
                    <span className="font-bold text-white/70">Day 1</span>
                    <span className="font-bold text-yellow-400">+50 Coins</span>
                  </li>
                  <li className="flex justify-between items-center bg-white/5 p-4 rounded-xl border border-orange-500/30">
                    <span className="font-bold text-white">Day 2</span>
                    <span className="font-bold text-yellow-400">+60 Coins</span>
                  </li>
                  <li className="flex justify-between items-center bg-white/5 p-4 rounded-xl">
                    <span className="font-bold text-white/70">Day 3</span>
                    <span className="font-bold text-yellow-400">+70 Coins</span>
                  </li>
                  <li className="flex justify-between items-center bg-white/5 p-4 rounded-xl">
                    <span className="font-bold text-white/70">Day 4+ (Caps at 300/day)</span>
                    <span className="font-bold text-yellow-400">Escalating</span>
                  </li>
                </ul>
              </div>
            </motion.div>
          )}

          {/* BATTLE PASS */}
          {activeTab === 'battlepass' && battlePass && (
            <motion.div key="battlepass" initial={{opacity:0, y:20}} animate={{opacity:1, y:0}} exit={{opacity:0}}>
              <div className="bg-white/5 border border-white/10 p-8 rounded-3xl mb-8 flex flex-col md:flex-row justify-between items-center gap-6">
                <div>
                  <h2 className="text-3xl font-black mb-2">{battlePass.season.name}</h2>
                  <p className="text-white/50">Gain XP by taking quizzes to unlock tiers.</p>
                </div>
                <div className="text-right">
                  <div className="text-sm font-bold text-white/50 uppercase tracking-widest mb-1">Your Tier</div>
                  <div className="text-5xl font-black text-blue-400">{battlePass.userProgression.tier}</div>
                </div>
              </div>

              <div className="space-y-4 relative">
                {/* Track Line */}
                <div className="absolute left-8 top-0 bottom-0 w-1 bg-white/10 hidden md:block"></div>

                {battlePass.season.tiers.map((tier: any) => {
                  const isUnlocked = battlePass.userProgression.currentXp >= tier.xpRequired;
                  return (
                    <div key={tier.id} className={`relative flex flex-col md:flex-row gap-6 p-6 rounded-2xl border ${isUnlocked ? 'bg-blue-900/20 border-blue-500/30' : 'bg-white/5 border-white/10 opacity-70'}`}>
                      <div className="flex flex-col items-center justify-center bg-black/50 w-16 h-16 rounded-xl shrink-0 z-10 border border-white/10">
                        <span className="text-xs font-bold text-white/50">TIER</span>
                        <span className="text-2xl font-black">{tier.level}</span>
                      </div>
                      
                      <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-4">
                        {/* Free Reward */}
                        <div className="bg-black/30 p-4 rounded-xl flex justify-between items-center">
                          <div>
                            <div className="text-xs font-bold text-white/50 mb-1">FREE PASS</div>
                            <div className="font-bold">{tier.freeRewardVal} {tier.freeRewardType}</div>
                          </div>
                          {isUnlocked ? (
                            <span className="px-3 py-1 bg-green-500/20 text-green-400 rounded-full text-xs font-bold">Unlocked</span>
                          ) : (
                            <span className="text-xs font-bold text-white/30">{tier.xpRequired} XP</span>
                          )}
                        </div>
                        
                        {/* Premium Reward */}
                        <div className={`p-4 rounded-xl flex justify-between items-center ${battlePass.userProgression.isPremium ? 'bg-gradient-to-r from-purple-900/50 to-blue-900/50 border border-purple-500/30' : 'bg-black/30 border border-white/5'}`}>
                          <div>
                            <div className="text-xs font-bold text-purple-400 mb-1 flex items-center gap-1">
                              <span>PREMIUM</span> 
                              {!battlePass.userProgression.isPremium && <span className="text-white/30">🔒</span>}
                            </div>
                            <div className="font-bold">{tier.premiumRewardVal} {tier.premiumRewardType}</div>
                          </div>
                          {isUnlocked && battlePass.userProgression.isPremium ? (
                            <span className="px-3 py-1 bg-green-500/20 text-green-400 rounded-full text-xs font-bold">Unlocked</span>
                          ) : null}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </motion.div>
          )}

        </AnimatePresence>
      </main>
    </div>
  );
}
