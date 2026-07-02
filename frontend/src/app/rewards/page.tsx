'use client';

import { useState, useEffect } from 'react';
import { gamificationAPI, userAPI } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import { useToast } from '@/context/ToastContext';
import { Flame, Gift, Shield, Lock, Unlock } from 'lucide-react';

export default function RewardsCenter() {
  const { user, isAuthenticated, isLoading } = useAuth();
  const { toast } = useToast();
  const router = useRouter();
  
  const [activeTab, setActiveTab] = useState<'streak' | 'spin' | 'battlepass'>('spin');
  const [stats, setStats] = useState<any>(null);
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

  async function loadData() {
    try {
      const db = await userAPI.getDashboard(user!.id);
      setStats(db);
      
      const bp = await gamificationAPI.getBattlePass();
      setBattlePass(bp);
    } catch (err) {
      console.error(err);
    }
  }

  const handleClaimStreak = async () => {
    try {
      const res = await gamificationAPI.processStreak();
      toast(`Streak active! ${res.streak} days. You earned ${res.coinsAwarded} coins.`, 'success');
      loadData();
    } catch (err: any) {
      toast(err.message, 'error');
    }
  };

  const handleSpin = async () => {
    if (stats?.coins < 100) return toast('Not enough coins!', 'error');
    setIsSpinning(true);
    setSpinResult(null);
    
    try {
      const res = await gamificationAPI.spinWheel();
      setTimeout(() => {
        setSpinResult(res.reward);
        setIsSpinning(false);
        loadData();
      }, 3000);
    } catch (err: any) {
      toast(err.message, 'error');
      setIsSpinning(false);
    }
  };

  if (isLoading || !user) return null;

  return (
    <div className="container" style={{ padding: 'var(--space-8) var(--space-4)', minHeight: 'calc(100vh - var(--nav-height))' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 'var(--space-4)', marginBottom: 'var(--space-8)' }}>
        <div>
          <h1 style={{ fontSize: 32, fontWeight: 700, marginBottom: 'var(--space-2)' }}>Reward Center</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: 16 }}>Claim daily streaks, spin the wheel, and unlock battle pass tiers!</p>
        </div>
        
        <div style={{ display: 'flex', gap: 'var(--space-2)', background: 'var(--bg-surface-1)', padding: 'var(--space-2)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-default)' }}>
          <button 
            onClick={() => setActiveTab('spin')} 
            className={`btn ${activeTab === 'spin' ? 'btn-primary' : 'btn-secondary'}`}
            style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}
          >
            <Gift size={16} /> Spin Wheel
          </button>
          <button 
            onClick={() => setActiveTab('streak')} 
            className={`btn ${activeTab === 'streak' ? 'btn-primary' : 'btn-secondary'}`}
            style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}
          >
            <Flame size={16} /> Daily Streak
          </button>
          <button 
            onClick={() => setActiveTab('battlepass')} 
            className={`btn ${activeTab === 'battlepass' ? 'btn-primary' : 'btn-secondary'}`}
            style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}
          >
            <Shield size={16} /> Battle Pass
          </button>
        </div>
      </div>

      <div>
        
        {/* SPIN WHEEL */}
        {activeTab === 'spin' && (
          <div style={{ display: 'flex', justifyContent: 'center', padding: 'var(--space-8) 0' }}>
            <div className="card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '100%', maxWidth: 600, padding: 'var(--space-12) var(--space-8)' }}>
              
              <h2 style={{ fontSize: 24, fontWeight: 700, marginBottom: 'var(--space-8)' }}>Fortune Wheel</h2>
              
              <div 
                style={{ 
                  width: 250, height: 250, borderRadius: 'var(--radius-full)', 
                  border: '8px solid var(--border-default)', marginBottom: 'var(--space-8)', 
                  position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center', 
                  overflow: 'hidden', background: 'var(--bg-surface-3)',
                  transition: isSpinning ? 'transform 3s cubic-bezier(0.2, 0.8, 0.2, 1)' : 'none',
                  transform: isSpinning ? 'rotate(1800deg)' : 'rotate(0deg)'
                }}
              >
                <div style={{ position: 'absolute', width: '100%', height: 4, background: 'var(--border-default)', transform: 'rotate(0deg)' }}></div>
                <div style={{ position: 'absolute', width: '100%', height: 4, background: 'var(--border-default)', transform: 'rotate(45deg)' }}></div>
                <div style={{ position: 'absolute', width: '100%', height: 4, background: 'var(--border-default)', transform: 'rotate(90deg)' }}></div>
                <div style={{ position: 'absolute', width: '100%', height: 4, background: 'var(--border-default)', transform: 'rotate(135deg)' }}></div>
                <div style={{ fontSize: 48, fontWeight: 800, color: 'var(--text-tertiary)', zIndex: 10 }}>?</div>
              </div>
              
              <div style={{ textAlign: 'center', marginBottom: 'var(--space-8)' }}>
                <button 
                  onClick={handleSpin}
                  disabled={isSpinning || stats?.coins < 100}
                  className="btn btn-primary"
                  style={{ padding: 'var(--space-4) var(--space-12)', fontSize: 18 }}
                >
                  {isSpinning ? 'SPINNING...' : 'SPIN FOR 100 🪙'}
                </button>
                <p style={{ color: 'var(--text-secondary)', fontSize: 14, marginTop: 'var(--space-4)', fontWeight: 600 }}>
                  Your Balance: {stats?.coins || 0} Coins
                </p>
              </div>

              {spinResult && !isSpinning && (
                <div style={{ 
                  background: 'rgba(34, 197, 94, 0.1)', color: 'var(--success)', 
                  padding: 'var(--space-4) var(--space-8)', borderRadius: 'var(--radius-md)', 
                  border: '1px solid rgba(34, 197, 94, 0.2)', fontWeight: 700, fontSize: 20, textAlign: 'center' 
                }}>
                  🎉 YOU WON: {spinResult.label}! 🎉
                </div>
              )}
            </div>
          </div>
        )}

        {/* DAILY STREAK */}
        {activeTab === 'streak' && (
          <div className="grid-2">
            <div className="card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', padding: 'var(--space-12) var(--space-6)', border: '1px solid var(--accent)' }}>
              <Flame size={64} style={{ color: 'var(--accent)', marginBottom: 'var(--space-6)' }} />
              <h3 style={{ fontSize: 24, fontWeight: 700, marginBottom: 'var(--space-2)' }}>Current Streak</h3>
              <div style={{ fontSize: 64, fontWeight: 800, color: 'var(--accent)', marginBottom: 'var(--space-8)' }}>{stats?.streakCount || 0} Days</div>
              <button 
                onClick={handleClaimStreak}
                className="btn btn-primary"
                style={{ width: '100%', padding: 'var(--space-4)' }}
              >
                Claim Daily Login Bonus
              </button>
            </div>
            
            <div className="card">
              <h3 style={{ fontSize: 20, fontWeight: 700, marginBottom: 'var(--space-6)' }}>Streak Rewards</h3>
              <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
                <li style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'var(--bg-surface-2)', padding: 'var(--space-4)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-default)' }}>
                  <span style={{ fontWeight: 600, color: 'var(--text-secondary)' }}>Day 1</span>
                  <span style={{ fontWeight: 700, color: '#f59e0b' }}>+50 Coins</span>
                </li>
                <li style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'var(--accent-light)', padding: 'var(--space-4)', borderRadius: 'var(--radius-md)', border: '1px solid var(--accent)' }}>
                  <span style={{ fontWeight: 700, color: 'var(--accent)' }}>Day 2</span>
                  <span style={{ fontWeight: 800, color: '#f59e0b' }}>+60 Coins</span>
                </li>
                <li style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'var(--bg-surface-2)', padding: 'var(--space-4)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-default)' }}>
                  <span style={{ fontWeight: 600, color: 'var(--text-secondary)' }}>Day 3</span>
                  <span style={{ fontWeight: 700, color: '#f59e0b' }}>+70 Coins</span>
                </li>
                <li style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'var(--bg-surface-2)', padding: 'var(--space-4)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-default)' }}>
                  <span style={{ fontWeight: 600, color: 'var(--text-secondary)' }}>Day 4+ (Caps at 300/day)</span>
                  <span style={{ fontWeight: 700, color: '#f59e0b' }}>Escalating</span>
                </li>
              </ul>
            </div>
          </div>
        )}

        {/* BATTLE PASS */}
        {activeTab === 'battlepass' && battlePass && (
          <div>
            <div className="card" style={{ marginBottom: 'var(--space-8)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 'var(--space-6)' }}>
              <div>
                <h2 style={{ fontSize: 24, fontWeight: 700, marginBottom: 'var(--space-2)' }}>{battlePass.season.name}</h2>
                <p style={{ color: 'var(--text-secondary)' }}>Gain XP by taking quizzes to unlock tiers.</p>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-tertiary)', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 'var(--space-1)' }}>Your Tier</div>
                <div style={{ fontSize: 48, fontWeight: 800, color: 'var(--accent)' }}>{battlePass.userProgression.tier}</div>
              </div>
            </div>

            <div style={{ position: 'relative', display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
              <div style={{ position: 'absolute', left: 40, top: 0, bottom: 0, width: 4, background: 'var(--border-default)', zIndex: 0 }}></div>

              {battlePass.season.tiers.map((tier: any) => {
                const isUnlocked = battlePass.userProgression.currentXp >= tier.xpRequired;
                return (
                  <div key={tier.id} className="card" style={{ 
                    position: 'relative', display: 'flex', gap: 'var(--space-6)', 
                    opacity: isUnlocked ? 1 : 0.7, 
                    borderColor: isUnlocked ? 'var(--accent)' : 'var(--border-default)', 
                    background: isUnlocked ? 'var(--bg-surface-1)' : 'var(--bg-surface-2)', 
                    alignItems: 'center', zIndex: 1 
                  }}>
                    <div style={{ 
                      display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', 
                      background: isUnlocked ? 'var(--accent)' : 'var(--bg-surface-3)', 
                      width: 80, height: 80, borderRadius: 'var(--radius-md)', 
                      border: '1px solid var(--border-default)', flexShrink: 0,
                      color: isUnlocked ? '#fff' : 'var(--text-secondary)'
                    }}>
                      <span style={{ fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em' }}>TIER</span>
                      <span style={{ fontSize: 24, fontWeight: 800 }}>{tier.level}</span>
                    </div>
                    
                    <div className="grid-2" style={{ flex: 1, gap: 'var(--space-4)' }}>
                      {/* Free Reward */}
                      <div style={{ 
                        background: 'var(--bg-surface-2)', padding: 'var(--space-4)', borderRadius: 'var(--radius-md)', 
                        display: 'flex', justifyContent: 'space-between', alignItems: 'center', border: '1px solid var(--border-default)' 
                      }}>
                        <div>
                          <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-tertiary)', marginBottom: 'var(--space-1)' }}>FREE PASS</div>
                          <div style={{ fontWeight: 600, fontSize: 16 }}>{tier.freeRewardVal} {tier.freeRewardType}</div>
                        </div>
                        {isUnlocked ? (
                          <span className="badge" style={{ background: 'rgba(34, 197, 94, 0.1)', color: 'var(--success)' }}>
                            <Unlock size={14} style={{ marginRight: 4 }} /> Unlocked
                          </span>
                        ) : (
                          <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-tertiary)' }}>{tier.xpRequired} XP</span>
                        )}
                      </div>
                      
                      {/* Premium Reward */}
                      <div style={{ 
                        padding: 'var(--space-4)', borderRadius: 'var(--radius-md)', display: 'flex', justifyContent: 'space-between', 
                        alignItems: 'center', 
                        background: battlePass.userProgression.isPremium ? 'var(--accent-light)' : 'var(--bg-surface-2)', 
                        border: battlePass.userProgression.isPremium ? '1px solid var(--accent)' : '1px solid var(--border-default)' 
                      }}>
                        <div>
                          <div style={{ 
                            fontSize: 12, fontWeight: 700, color: battlePass.userProgression.isPremium ? 'var(--accent)' : 'var(--text-tertiary)', 
                            marginBottom: 'var(--space-1)', display: 'flex', alignItems: 'center', gap: 'var(--space-1)' 
                          }}>
                            <span>PREMIUM</span> 
                            {!battlePass.userProgression.isPremium && <Lock size={12} />}
                          </div>
                          <div style={{ fontWeight: 600, fontSize: 16 }}>{tier.premiumRewardVal} {tier.premiumRewardType}</div>
                        </div>
                        {isUnlocked && battlePass.userProgression.isPremium ? (
                          <span className="badge" style={{ background: 'rgba(34, 197, 94, 0.1)', color: 'var(--success)' }}>
                            <Unlock size={14} style={{ marginRight: 4 }} /> Unlocked
                          </span>
                        ) : null}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
