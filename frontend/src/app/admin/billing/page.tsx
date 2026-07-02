'use client';

import { useEffect, useState } from 'react';
import { adminAPI } from '@/lib/api';
import { Loader2, DollarSign, Users, UserMinus, TrendingUp } from 'lucide-react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';

export default function AdminBillingDashboard() {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const fetchStats = async () => {
    try {
      const data = await adminAPI.getBillingStats();
      setStats(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  const COLORS = ['#3b82f6', '#8b5cf6'];

  const chartData = [
    { name: 'Pro', value: stats?.planDistribution?.PRO || 0 },
    { name: 'Premium', value: stats?.planDistribution?.PREMIUM || 0 },
  ];

  return (
    <div className="min-h-screen bg-[#090a0f] text-white">
            <div className="max-w-6xl mx-auto px-6 pt-32 pb-24">
        <h1 className="text-3xl font-bold mb-8">Billing Overview</h1>

        {loading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="w-10 h-10 animate-spin text-blue-500" />
          </div>
        ) : (
          <div className="space-y-8">
            {/* KPI Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <div className="bg-white/5 border border-white/10 p-6 rounded-2xl">
                <div className="flex justify-between items-start mb-4">
                  <div className="w-10 h-10 bg-blue-500/20 text-blue-400 rounded-xl flex items-center justify-center">
                    <TrendingUp className="w-5 h-5" />
                  </div>
                </div>
                <h3 className="text-sm font-bold text-white/50 uppercase tracking-wider mb-1">MRR</h3>
                <p className="text-3xl font-black">${stats?.mrr?.toFixed(2) || '0.00'}</p>
              </div>

              <div className="bg-white/5 border border-white/10 p-6 rounded-2xl">
                <div className="flex justify-between items-start mb-4">
                  <div className="w-10 h-10 bg-green-500/20 text-green-400 rounded-xl flex items-center justify-center">
                    <DollarSign className="w-5 h-5" />
                  </div>
                </div>
                <h3 className="text-sm font-bold text-white/50 uppercase tracking-wider mb-1">ARR</h3>
                <p className="text-3xl font-black">${stats?.arr?.toFixed(2) || '0.00'}</p>
              </div>

              <div className="bg-white/5 border border-white/10 p-6 rounded-2xl">
                <div className="flex justify-between items-start mb-4">
                  <div className="w-10 h-10 bg-purple-500/20 text-purple-400 rounded-xl flex items-center justify-center">
                    <Users className="w-5 h-5" />
                  </div>
                </div>
                <h3 className="text-sm font-bold text-white/50 uppercase tracking-wider mb-1">Active Subs</h3>
                <p className="text-3xl font-black">{stats?.activeSubscriptions || 0}</p>
              </div>

              <div className="bg-white/5 border border-white/10 p-6 rounded-2xl">
                <div className="flex justify-between items-start mb-4">
                  <div className="w-10 h-10 bg-red-500/20 text-red-400 rounded-xl flex items-center justify-center">
                    <UserMinus className="w-5 h-5" />
                  </div>
                </div>
                <h3 className="text-sm font-bold text-white/50 uppercase tracking-wider mb-1">Canceled Subs</h3>
                <p className="text-3xl font-black">{stats?.canceledSubscriptions || 0}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="bg-white/5 border border-white/10 p-6 rounded-2xl h-[400px]">
                <h3 className="font-bold text-lg mb-6">Plan Distribution</h3>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={chartData} cx="50%" cy="50%" outerRadius={120} dataKey="value" label={({ name, percent }) => `${name} ${((percent || 0) * 100).toFixed(0)}%`}>
                      {chartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={{ backgroundColor: '#000', border: '1px solid rgba(255,255,255,0.1)' }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              <div className="bg-white/5 border border-white/10 p-6 rounded-2xl overflow-y-auto h-[400px]">
                <h3 className="font-bold text-lg mb-6">Recent Payments</h3>
                <div className="space-y-4">
                  {stats?.recentInvoices?.map((inv: any) => (
                    <div key={inv.id} className="flex justify-between items-center p-4 bg-black/30 rounded-xl border border-white/5">
                      <div>
                        <p className="font-bold text-sm truncate w-40">{inv.userId}</p>
                        <p className="text-xs text-white/40">{new Date(inv.createdAt).toLocaleString()}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-black">${inv.amount.toFixed(2)}</p>
                        <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded-full ${inv.status === 'PAID' ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}`}>
                          {inv.status}
                        </span>
                      </div>
                    </div>
                  ))}
                  {stats?.recentInvoices?.length === 0 && <p className="text-white/40 text-center">No recent payments.</p>}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
