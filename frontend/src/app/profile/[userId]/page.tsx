'use client';

import { useEffect, useState, use } from 'react';
import { useRouter } from 'next/navigation';
import { userAPI } from '@/lib/api';

export default function PublicProfilePage({ params }: { params: Promise<{ userId: string }> }) {
  const resolvedParams = use(params);
  const userId = resolvedParams.userId;
  const router = useRouter();
  const [profileData, setProfileData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (userId) {
      userAPI.getProfile(userId)
        .then(res => {
          setProfileData(res);
          setIsLoading(false);
        })
        .catch(err => {
          console.error(err);
          setIsLoading(false);
        });
    }
  }, [userId]);

  if (isLoading) {
    return <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>Loading Profile...</div>;
  }

  if (!profileData) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
                <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 'var(--space-4)' }}>
          <h2 style={{ fontSize: 32, fontWeight: 700 }}>User Not Found</h2>
          <button onClick={() => router.push('/leaderboard')} className="btn btn-secondary">Return to Leaderboard</button>
        </div>
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
            
      <div className="container" style={{ display: 'flex', justifyContent: 'center', padding: 'var(--space-12) var(--space-4)' }}>
        
        <div className="card" style={{ width: '100%', maxWidth: 600, display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', padding: 'var(--space-12) var(--space-6)' }}>
          
          <div style={{ 
            width: 128, height: 128, borderRadius: 'var(--radius-full)', 
            background: 'var(--bg-surface-3)', border: '4px solid var(--accent)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', 
            fontWeight: 800, color: 'var(--text-primary)', fontSize: 48, marginBottom: 'var(--space-8)' 
          }}>
            {profileData.firstName[0]}
          </div>

          <h1 style={{ fontSize: 40, marginBottom: 'var(--space-2)', fontWeight: 800 }}>
            {profileData.firstName} {profileData.lastName}
          </h1>
          
          <div style={{ color: 'var(--text-secondary)', fontSize: 20, marginBottom: 'var(--space-8)', fontWeight: 600 }}>
            Level {profileData.profile?.level || 1} <span style={{ margin: '0 8px', color: 'var(--text-tertiary)' }}>•</span> {profileData.profile?.totalScore || 0} XP
          </div>

          <div style={{ display: 'flex', gap: 'var(--space-8)', justifyContent: 'center', width: '100%', borderTop: '1px solid var(--border-default)', paddingTop: 'var(--space-8)' }}>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <span style={{ fontSize: 14, color: 'var(--text-tertiary)', textTransform: 'uppercase', letterSpacing: '0.1em', fontWeight: 700, marginBottom: 'var(--space-2)' }}>Country</span>
              <span style={{ fontSize: 20, fontWeight: 700 }}>{profileData.profile?.country || 'Unknown'}</span>
            </div>
            <div style={{ width: 1, background: 'var(--border-default)' }}></div>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <span style={{ fontSize: 14, color: 'var(--text-tertiary)', textTransform: 'uppercase', letterSpacing: '0.1em', fontWeight: 700, marginBottom: 'var(--space-2)' }}>College</span>
              <span style={{ fontSize: 20, fontWeight: 700 }}>{profileData.profile?.college || 'Unknown'}</span>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
