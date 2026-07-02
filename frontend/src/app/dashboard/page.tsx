'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { userAPI, quizAPI } from '@/lib/api';

import Sidebar from '@/components/dashboard/Sidebar';
import OverviewTab from '@/components/dashboard/OverviewTab';
import ProgressTab from '@/components/dashboard/ProgressTab';
import LibraryTab from '@/components/dashboard/LibraryTab';
import SettingsTab from '@/components/dashboard/SettingsTab';

export default function DashboardPage() {
  const { user, isAuthenticated, isLoading: isAuthLoading } = useAuth();
  const router = useRouter();

  const [activeTab, setActiveTab] = useState('overview');
  const [data, setData] = useState<any>(null);
  const [categories, setCategories] = useState<any[]>([]);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!isAuthLoading && !isAuthenticated) {
      router.push('/login');
    }
  }, [isAuthenticated, isAuthLoading, router]);

  useEffect(() => {
    if (user && isAuthenticated) {
      Promise.all([
        userAPI.getDashboard(user.id),
        quizAPI.getCategories(),
      ])
        .then(([dashboardRes, categoriesRes]) => {
          setData(dashboardRes);
          setCategories(categoriesRes || []);
          setIsLoading(false);
        })
        .catch(err => {
          console.error('Failed to fetch dashboard data', err);
          setErrorMsg(err.message || String(err));
          setIsLoading(false);
        });
    }
  }, [user, isAuthenticated]);

  if (isAuthLoading || isLoading || !data) {
    if (errorMsg) {
      return (
        <div className="container" style={{
          paddingTop: 'var(--space-24)', textAlign: 'center',
        }}>
          <h3 style={{ fontSize: 18, fontWeight: 600, marginBottom: 'var(--space-2)' }}>
            Failed to load dashboard
          </h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: 14 }}>{errorMsg}</p>
        </div>
      );
    }
    return (
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        minHeight: 'calc(100vh - var(--nav-height))',
        color: 'var(--text-secondary)', fontSize: 14,
      }}>
        Loading...
      </div>
    );
  }

  return (
    <div className="dashboard-layout">
      <div className="dashboard-container">
        <Sidebar
          user={user}
          subscription={data.subscription || 'FREE'}
          activeTab={activeTab}
          onTabChange={setActiveTab}
        />

        <main className="dashboard-main">
          {activeTab === 'overview' && (
            <OverviewTab data={data} categories={categories} />
          )}
          {activeTab === 'progress' && (
            <ProgressTab data={data} />
          )}
          {activeTab === 'library' && (
            <LibraryTab data={data} />
          )}
          {activeTab === 'settings' && (
            <SettingsTab data={data} />
          )}
        </main>
      </div>
    </div>
  );
}
