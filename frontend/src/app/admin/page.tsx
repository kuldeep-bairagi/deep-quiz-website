'use client';

import { useState, useEffect } from 'react';
import { adminAPI } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar, AreaChart, Area
} from 'recharts';
import BulkImport from '@/components/admin/BulkImport';

export default function AdminDashboardPage() {
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();
  
  const [kpis, setKpis] = useState<any>(null);
  const [charts, setCharts] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'overview' | 'import'>('overview');

  useEffect(() => {
    async function loadData() {
      try {
        const [kpiRes, chartRes] = await Promise.all([
          adminAPI.getAnalyticsKPIs(),
          adminAPI.getAnalyticsCharts()
        ]);
        setKpis(kpiRes);
        setCharts(chartRes);
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    }

    if (!authLoading && isAuthenticated && user?.role === 'ADMIN') {
      loadData();
    }
  }, [isAuthenticated, authLoading, user]);

  if (authLoading || isLoading) return null;

  if (user?.role !== 'ADMIN') {
    return <div style={{ padding: 'var(--space-8)', textAlign: 'center' }}>Unauthorized</div>;
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
            
      <main className="container" style={{ padding: 'var(--space-12) var(--space-6)', flex: 1, display: 'flex', flexDirection: 'column' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', marginBottom: 'var(--space-8)', gap: 'var(--space-4)' }}>
          <h1 style={{ fontSize: 30, fontWeight: 900, letterSpacing: '-0.02em' }}>Admin Dashboard</h1>
          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', background: 'var(--bg-surface-2)', padding: 'var(--space-1)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-default)' }}>
            <button 
              style={{ 
                padding: 'var(--space-2) var(--space-4)', 
                borderRadius: 'var(--radius-md)', 
                fontSize: 14, fontWeight: 700, 
                transition: 'all 0.2s',
                background: activeTab === 'overview' ? 'var(--bg-surface-3)' : 'transparent',
                color: activeTab === 'overview' ? 'var(--text-primary)' : 'var(--text-secondary)'
              }}
              onClick={() => setActiveTab('overview')}
            >
              Analytics Overview
            </button>
            <button 
              style={{ 
                padding: 'var(--space-2) var(--space-4)', 
                borderRadius: 'var(--radius-md)', 
                fontSize: 14, fontWeight: 700, 
                transition: 'all 0.2s',
                background: activeTab === 'import' ? 'var(--primary)' : 'transparent',
                color: activeTab === 'import' ? '#fff' : 'var(--text-secondary)'
              }}
              onClick={() => setActiveTab('import')}
            >
              Bulk Import
            </button>
          </div>
        </div>

        {activeTab === 'import' && <BulkImport />}

        {activeTab === 'overview' && (
          <>
            {/* KPIs */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 'var(--space-4)', marginBottom: 'var(--space-8)' }}>
              <div className="card" style={{ padding: 'var(--space-6)' }}>
                <div style={{ color: 'var(--text-tertiary)', fontSize: 14, fontWeight: 700, marginBottom: 'var(--space-2)' }}>Total Revenue</div>
                <div style={{ fontSize: 30, fontWeight: 900, color: 'var(--success)' }}>${kpis?.totalRevenue.toFixed(2)}</div>
              </div>
              <div className="card" style={{ padding: 'var(--space-6)' }}>
                <div style={{ color: 'var(--text-tertiary)', fontSize: 14, fontWeight: 700, marginBottom: 'var(--space-2)' }}>Monthly Recurring Revenue</div>
                <div style={{ fontSize: 30, fontWeight: 900, color: '#60a5fa' }}>${kpis?.mrr.toFixed(2)}</div>
              </div>
              <div className="card" style={{ padding: 'var(--space-6)' }}>
                <div style={{ color: 'var(--text-tertiary)', fontSize: 14, fontWeight: 700, marginBottom: 'var(--space-2)' }}>Total Users</div>
                <div style={{ fontSize: 30, fontWeight: 900, color: 'var(--accent)' }}>{kpis?.totalUsers}</div>
              </div>
              <div className="card" style={{ padding: 'var(--space-6)' }}>
                <div style={{ color: 'var(--text-tertiary)', fontSize: 14, fontWeight: 700, marginBottom: 'var(--space-2)' }}>Quiz Completion Rate</div>
                <div style={{ fontSize: 30, fontWeight: 900, color: '#facc15' }}>{kpis?.completionRate}%</div>
              </div>
            </div>

            {/* Charts Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: 'var(--space-8)', marginBottom: 'var(--space-8)' }}>
              
              {/* Revenue Chart */}
              <div className="card" style={{ padding: 'var(--space-6)', height: 400 }}>
                <h3 style={{ fontWeight: 700, fontSize: 18, marginBottom: 'var(--space-6)' }}>Revenue Over Time (7 Days)</h3>
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={charts?.revenueData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border-default)" />
                    <XAxis dataKey="date" stroke="var(--text-secondary)" fontSize={12} />
                    <YAxis stroke="var(--text-secondary)" fontSize={12} />
                    <Tooltip 
                      contentStyle={{ backgroundColor: 'var(--bg-surface-2)', borderColor: 'var(--border-default)', borderRadius: 'var(--radius-md)' }}
                      itemStyle={{ color: 'var(--success)', fontWeight: 700 }}
                    />
                    <Line type="monotone" dataKey="revenue" stroke="var(--success)" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 6 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>

              {/* Growth Chart */}
              <div className="card" style={{ padding: 'var(--space-6)', height: 400 }}>
                <h3 style={{ fontWeight: 700, fontSize: 18, marginBottom: 'var(--space-6)' }}>User Growth (7 Days)</h3>
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={charts?.growthData}>
                    <defs>
                      <linearGradient id="colorUsers" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="var(--accent)" stopOpacity={0.8}/>
                        <stop offset="95%" stopColor="var(--accent)" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border-default)" />
                    <XAxis dataKey="date" stroke="var(--text-secondary)" fontSize={12} />
                    <YAxis stroke="var(--text-secondary)" fontSize={12} />
                    <Tooltip 
                      contentStyle={{ backgroundColor: 'var(--bg-surface-2)', borderColor: 'var(--border-default)', borderRadius: 'var(--radius-md)' }}
                      itemStyle={{ color: 'var(--accent)', fontWeight: 700 }}
                    />
                    <Area type="monotone" dataKey="users" stroke="var(--accent)" fillOpacity={1} fill="url(#colorUsers)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>

            </div>

            {/* Funnel & Heatmap Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: 'var(--space-8)' }}>
              
              {/* Quiz Funnel */}
              <div className="card" style={{ padding: 'var(--space-6)', height: 400 }}>
                <h3 style={{ fontWeight: 700, fontSize: 18, marginBottom: 'var(--space-6)' }}>Global Quiz Funnel</h3>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={charts?.funnelData} layout="vertical" margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border-default)" />
                    <XAxis type="number" stroke="var(--text-secondary)" fontSize={12} />
                    <YAxis dataKey="name" type="category" stroke="var(--text-secondary)" fontSize={12} width={100} />
                    <Tooltip 
                      contentStyle={{ backgroundColor: 'var(--bg-surface-2)', borderColor: 'var(--border-default)', borderRadius: 'var(--radius-md)' }}
                      itemStyle={{ color: '#60a5fa', fontWeight: 700 }}
                    />
                    <Bar dataKey="value" fill="#60a5fa" radius={[0, 4, 4, 0]} barSize={40} />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              {/* Activity Heatmap Mockup */}
              <div className="card" style={{ padding: 'var(--space-6)' }}>
                <h3 style={{ fontWeight: 700, fontSize: 18, marginBottom: 'var(--space-6)' }}>Activity Heatmap (Peak Times)</h3>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 'var(--space-2)' }}>
                  {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(day => (
                    <div key={day} style={{ textAlign: 'center', fontSize: 12, fontWeight: 700, color: 'var(--text-tertiary)', marginBottom: 'var(--space-2)' }}>{day}</div>
                  ))}
                  {/* Generate 28 mock heatmap cells deterministically */}
                  {Array.from({ length: 28 }).map((_, i) => {
                    const intensity = (i * 0.1) % 1;
                    return (
                      <div 
                        key={i} 
                        style={{
                          aspectRatio: '1/1',
                          borderRadius: 'var(--radius-sm)',
                          cursor: 'pointer',
                          backgroundColor: `rgba(99, 102, 241, ${0.1 + intensity * 0.9})`,
                          transition: 'opacity 0.2s'
                        }}
                        title={`Activity level: ${Math.round(intensity * 100)}%`}
                        onMouseOver={(e) => e.currentTarget.style.opacity = '0.8'}
                        onMouseOut={(e) => e.currentTarget.style.opacity = '1'}
                      />
                    )
                  })}
                </div>
                <div style={{ marginTop: 'var(--space-6)', display: 'flex', alignItems: 'center', gap: 'var(--space-2)', fontSize: 12, color: 'var(--text-tertiary)', justifyContent: 'flex-end' }}>
                  <span>Less</span>
                  <div style={{ width: 16, height: 16, borderRadius: 2, background: 'rgba(99, 102, 241, 0.1)' }}></div>
                  <div style={{ width: 16, height: 16, borderRadius: 2, background: 'rgba(99, 102, 241, 0.5)' }}></div>
                  <div style={{ width: 16, height: 16, borderRadius: 2, background: 'rgba(99, 102, 241, 1)' }}></div>
                  <span>More</span>
                </div>
              </div>

            </div>
          </>
        )}

      </main>
    </div>
  );
}
