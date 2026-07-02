'use client';

import { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { userAPI } from '@/lib/api';
import { UserCog, SlidersHorizontal } from 'lucide-react';

interface SettingsTabProps {
  data: any;
}

export default function SettingsTab({ data }: SettingsTabProps) {
  const { user } = useAuth();
  const { toast } = useToast();

  const [firstName, setFirstName] = useState(user?.firstName || '');
  const [lastName, setLastName] = useState(user?.lastName || '');
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    if (!user?.id) return;
    setSaving(true);
    try {
      await userAPI.updateProfile(user.id, { firstName, lastName });
      toast('Profile updated successfully!', 'success');
    } catch (err: any) {
      toast(err.message || 'Failed to update profile', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
      {/* Profile */}
      <div className="card">
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)', marginBottom: 'var(--space-6)' }}>
          <UserCog size={18} style={{ color: 'var(--accent)' }} />
          <h3 style={{ fontSize: 16, fontWeight: 600 }}>Profile Settings</h3>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)', maxWidth: 400 }}>
          <div className="input-group">
            <label>Email Address</label>
            <input type="text" disabled value={user?.email || ''} className="input-field" style={{ opacity: 0.5 }} />
          </div>
          <div className="input-group">
            <label>First Name</label>
            <input
              type="text"
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              className="input-field"
            />
          </div>
          <div className="input-group">
            <label>Last Name</label>
            <input
              type="text"
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              className="input-field"
            />
          </div>
          <button
            onClick={handleSave}
            disabled={saving}
            className="btn btn-primary"
            style={{ alignSelf: 'flex-start', marginTop: 'var(--space-2)' }}
          >
            {saving ? 'Saving...' : 'Save Profile'}
          </button>
        </div>
      </div>

      {/* Preferences */}
      <div className="card">
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)', marginBottom: 'var(--space-6)' }}>
          <SlidersHorizontal size={18} style={{ color: 'var(--accent)' }} />
          <h3 style={{ fontSize: 16, fontWeight: 600 }}>Preferences</h3>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-5)' }}>
          <div style={{
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            paddingBottom: 'var(--space-5)',
            borderBottom: '1px solid var(--border-default)',
          }}>
            <div>
              <h4 style={{ fontSize: 14, fontWeight: 600, marginBottom: 2 }}>Email Notifications</h4>
              <p style={{ fontSize: 13, color: 'var(--text-tertiary)' }}>Receive weekly progress reports</p>
            </div>
            <input
              type="checkbox"
              defaultChecked={data.settings?.emailNotifications}
              style={{ width: 18, height: 18, cursor: 'pointer', accentColor: 'var(--accent)' }}
            />
          </div>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div>
              <h4 style={{ fontSize: 14, fontWeight: 600, marginBottom: 2 }}>Dark Mode</h4>
              <p style={{ fontSize: 13, color: 'var(--text-tertiary)' }}>Always enabled</p>
            </div>
            <input
              type="checkbox"
              defaultChecked={true}
              disabled
              style={{ width: 18, height: 18, cursor: 'not-allowed', accentColor: 'var(--accent)', opacity: 0.5 }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
