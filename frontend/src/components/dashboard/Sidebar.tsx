'use client';

import { useRouter } from 'next/navigation';
import { LayoutDashboard, TrendingUp, Library, Settings } from 'lucide-react';

interface SidebarProps {
  user: any;
  subscription: string;
  activeTab: string;
  onTabChange: (tab: string) => void;
}

const TABS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'progress', label: 'Progress', icon: TrendingUp },
  { id: 'library', label: 'Library', icon: Library },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export default function Sidebar({ user, subscription, activeTab, onTabChange }: SidebarProps) {
  const router = useRouter();

  return (
    <aside className="sidebar">
      <div className="card" style={{ padding: 'var(--space-6)' }}>
        {/* User Info */}
        <div style={{ marginBottom: 'var(--space-6)', paddingBottom: 'var(--space-6)', borderBottom: '1px solid var(--border-default)' }}>
          <div style={{
            width: 40, height: 40, borderRadius: 'var(--radius-full)',
            background: 'var(--accent)', color: '#fff',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontWeight: 600, fontSize: 16, marginBottom: 'var(--space-3)',
          }}>
            {user?.firstName?.charAt(0)?.toUpperCase() || 'U'}
          </div>
          <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 'var(--space-1)' }}>
            {user?.firstName} {user?.lastName}
          </h3>
          <span className="badge" style={{
            background: subscription === 'PRO' ? 'rgba(245, 158, 11, 0.12)' : 'var(--accent-light)',
            color: subscription === 'PRO' ? '#f59e0b' : 'var(--accent)',
          }}>
            {subscription} Plan
          </span>
        </div>

        {/* Navigation */}
        <nav className="sidebar-nav">
          {TABS.map(tab => (
            <button
              key={tab.id}
              onClick={() => onTabChange(tab.id)}
              className={`sidebar-link ${activeTab === tab.id ? 'sidebar-link-active' : ''}`}
            >
              <tab.icon size={16} />
              {tab.label}
            </button>
          ))}
        </nav>

        {/* Upgrade CTA */}
        {subscription !== 'PRO' && subscription !== 'ULTRA' && (
          <div style={{ marginTop: 'var(--space-6)', paddingTop: 'var(--space-6)', borderTop: '1px solid var(--border-default)' }}>
            <button
              onClick={() => router.push('/pricing')}
              className="btn btn-primary"
              style={{ width: '100%' }}
            >
              Upgrade to Pro
            </button>
          </div>
        )}
      </div>
    </aside>
  );
}
