'use client';

import { useState, useEffect } from 'react';
import Navbar from '@/components/layout/Navbar';
import { adminAPI } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar, AreaChart, Area
} from 'recharts';

export default function AdminDashboardPage() {
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();
  
  const [kpis, setKpis] = useState<any>(null);
  const [charts, setCharts] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && isAuthenticated && user?.role === 'ADMIN') {
      loadData();
    }
  }, [isAuthenticated, authLoading, user]);

  const loadData = async () => {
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
  };

  if (authLoading || isLoading) return null;

  if (user?.role !== 'ADMIN') {
    return <div className="p-8 text-center text-white">Unauthorized</div>;
  }

  return (
    <div className="min-h-screen bg-[var(--bg-primary)] text-white font-sans flex flex-col">
      <Navbar />
      
      <main className="flex-1 max-w-7xl mx-auto w-full px-6 pt-24 pb-12 flex flex-col">
        <h1 className="text-3xl font-black tracking-tight mb-8">Analytics & Growth Dashboard</h1>

        {/* KPIs */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
            <div className="text-white/50 text-sm font-bold mb-2">Total Revenue</div>
            <div className="text-3xl font-black text-green-400">${kpis?.totalRevenue.toFixed(2)}</div>
          </div>
          <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
            <div className="text-white/50 text-sm font-bold mb-2">Monthly Recurring Revenue</div>
            <div className="text-3xl font-black text-blue-400">${kpis?.mrr.toFixed(2)}</div>
          </div>
          <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
            <div className="text-white/50 text-sm font-bold mb-2">Total Users</div>
            <div className="text-3xl font-black text-purple-400">{kpis?.totalUsers}</div>
          </div>
          <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
            <div className="text-white/50 text-sm font-bold mb-2">Quiz Completion Rate</div>
            <div className="text-3xl font-black text-yellow-400">{kpis?.completionRate}%</div>
          </div>
        </div>

        {/* Charts Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          
          {/* Revenue Chart */}
          <div className="bg-white/5 border border-white/10 rounded-3xl p-6 h-[400px]">
            <h3 className="font-bold text-lg mb-6">Revenue Over Time (7 Days)</h3>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={charts?.revenueData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" />
                <XAxis dataKey="date" stroke="#ffffff50" fontSize={12} />
                <YAxis stroke="#ffffff50" fontSize={12} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#111', borderColor: '#333' }}
                  itemStyle={{ color: '#4ade80' }}
                />
                <Line type="monotone" dataKey="revenue" stroke="#4ade80" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 6 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* Growth Chart */}
          <div className="bg-white/5 border border-white/10 rounded-3xl p-6 h-[400px]">
            <h3 className="font-bold text-lg mb-6">User Growth (7 Days)</h3>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={charts?.growthData}>
                <defs>
                  <linearGradient id="colorUsers" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#a855f7" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="#a855f7" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" />
                <XAxis dataKey="date" stroke="#ffffff50" fontSize={12} />
                <YAxis stroke="#ffffff50" fontSize={12} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#111', borderColor: '#333' }}
                  itemStyle={{ color: '#a855f7' }}
                />
                <Area type="monotone" dataKey="users" stroke="#a855f7" fillOpacity={1} fill="url(#colorUsers)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>

        </div>

        {/* Funnel & Heatmap Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          
          {/* Quiz Funnel */}
          <div className="bg-white/5 border border-white/10 rounded-3xl p-6 h-[400px]">
            <h3 className="font-bold text-lg mb-6">Global Quiz Funnel</h3>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={charts?.funnelData} layout="vertical" margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" />
                <XAxis type="number" stroke="#ffffff50" fontSize={12} />
                <YAxis dataKey="name" type="category" stroke="#ffffff50" fontSize={12} width={100} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#111', borderColor: '#333' }}
                  itemStyle={{ color: '#60a5fa' }}
                />
                <Bar dataKey="value" fill="#60a5fa" radius={[0, 4, 4, 0]} barSize={40} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Activity Heatmap Mockup */}
          <div className="bg-white/5 border border-white/10 rounded-3xl p-6">
            <h3 className="font-bold text-lg mb-6">Activity Heatmap (Peak Times)</h3>
            <div className="grid grid-cols-7 gap-2">
              {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(day => (
                <div key={day} className="text-center text-xs font-bold text-white/50 mb-2">{day}</div>
              ))}
              {/* Generate 28 mock heatmap cells */}
              {Array.from({ length: 28 }).map((_, i) => {
                const intensity = Math.random();
                return (
                  <div 
                    key={i} 
                    className="aspect-square rounded-md transition-opacity hover:opacity-80 cursor-pointer"
                    style={{
                      backgroundColor: `rgba(99, 102, 241, ${0.1 + intensity * 0.9})`
                    }}
                    title={`Activity level: ${Math.round(intensity * 100)}%`}
                  />
                )
              })}
            </div>
            <div className="mt-6 flex items-center gap-2 text-xs text-white/50 justify-end">
              <span>Less</span>
              <div className="w-4 h-4 rounded-sm bg-indigo-500/10"></div>
              <div className="w-4 h-4 rounded-sm bg-indigo-500/50"></div>
              <div className="w-4 h-4 rounded-sm bg-indigo-500"></div>
              <span>More</span>
            </div>
          </div>

        </div>

      </main>
    </div>
  );
}
