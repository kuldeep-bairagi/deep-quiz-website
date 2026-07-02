'use client';

import React, { useEffect, useState } from 'react';
import { progressAPI } from '@/lib/api';
import { ActivityLineChart, CategoryBarChart } from '@/components/dashboard/ProgressCharts';
import { Trophy, Target, BarChart2, CheckCircle, Activity, Brain } from 'lucide-react';

export default function ProgressPage() {
  const [loading, setLoading] = useState(true);
  const [summary, setSummary] = useState<any>(null);
  const [categories, setCategories] = useState<any[]>([]);
  const [history, setHistory] = useState<any[]>([]);

  useEffect(() => {
    async function fetchProgress() {
      try {
        const [sum, cat, hist] = await Promise.all([
          progressAPI.getSummary(),
          progressAPI.getCategories(),
          progressAPI.getHistory(),
        ]);
        setSummary(sum);
        setCategories(cat);
        setHistory(hist);
      } catch (err) {
        console.error('Failed to load progress', err);
      } finally {
        setLoading(false);
      }
    }
    fetchProgress();
  }, []);

  if (loading) {
    return (
      <div className="flex h-full items-center justify-center">
        <div className="w-8 h-8 border-4 border-[var(--primary)] border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 max-w-7xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold mb-2">My Progress</h1>
        <p className="text-gray-400">Track your learning journey and performance across different categories.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <MetricCard 
          title="Total Quizzes" 
          value={summary?.totalQuizzes || 0} 
          icon={<Trophy className="text-yellow-400" size={24} />} 
          color="rgba(250, 204, 21, 0.1)"
        />
        <MetricCard 
          title="Average Accuracy" 
          value={`${summary?.averageAccuracy || 0}%`} 
          icon={<Target className="text-green-400" size={24} />} 
          color="rgba(74, 222, 128, 0.1)"
        />
        <MetricCard 
          title="Total Questions" 
          value={summary?.totalQuestions || 0} 
          icon={<CheckCircle className="text-blue-400" size={24} />} 
          color="rgba(96, 165, 250, 0.1)"
        />
        <MetricCard 
          title="Average Score" 
          value={summary?.averageScore || 0} 
          icon={<BarChart2 className="text-purple-400" size={24} />} 
          color="rgba(192, 132, 252, 0.1)"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-[#111] border border-[#222] rounded-xl p-6">
          <div className="flex items-center gap-2 mb-6">
            <Activity className="text-[var(--primary)]" size={20} />
            <h2 className="text-xl font-bold">Activity (Last 14 Days)</h2>
          </div>
          <ActivityLineChart data={history} />
        </div>

        <div className="bg-[#111] border border-[#222] rounded-xl p-6">
          <div className="flex items-center gap-2 mb-6">
            <Brain className="text-[var(--primary)]" size={20} />
            <h2 className="text-xl font-bold">Category Accuracy</h2>
          </div>
          <CategoryBarChart data={categories} />
        </div>
      </div>
    </div>
  );
}

function MetricCard({ title, value, icon, color }: { title: string, value: string | number, icon: React.ReactNode, color: string }) {
  return (
    <div className="bg-[#111] border border-[#222] p-6 rounded-xl flex items-center justify-between hover:border-[#333] transition-colors">
      <div>
        <p className="text-sm text-gray-400 mb-1">{title}</p>
        <p className="text-3xl font-bold">{value}</p>
      </div>
      <div className="w-12 h-12 rounded-full flex items-center justify-center" style={{ backgroundColor: color }}>
        {icon}
      </div>
    </div>
  );
}
