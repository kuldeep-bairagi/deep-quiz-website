'use client';

import { useState, useEffect } from 'react';
import { subscriptionsAPI } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';

export default function BillingPage() {
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const { toast } = useToast();
  
  const [subInfo, setSubInfo] = useState<any>(null);
  const [invoices, setInvoices] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    if (!authLoading && isAuthenticated) {
      loadData();
    }
  }, [isAuthenticated, authLoading]);

  async function loadData() {
    try {
      const [infoRes, invRes] = await Promise.all([
        subscriptionsAPI.getInfo(),
        subscriptionsAPI.getInvoices()
      ]);
      setSubInfo(infoRes);
      setInvoices(invRes);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCancel = async () => {
    if (!confirm('Are you sure you want to cancel your subscription?')) return;
    
    setActionLoading(true);
    try {
      await subscriptionsAPI.cancel();
      toast('Subscription cancelled. You will have access until the end of your billing period.', 'success');
      await loadData();
    } catch (err: any) {
      toast(err.message || 'Failed to cancel subscription', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  if (authLoading || isLoading) return null;

  return (
    <div className="min-h-screen bg-[var(--bg-primary)] text-white font-sans flex flex-col">
            
      <main className="flex-1 max-w-4xl mx-auto w-full px-6 pt-24 pb-12 flex flex-col">
        <h1 className="text-3xl font-black tracking-tight mb-8">Billing & Subscription</h1>

        {/* Current Plan Overview */}
        <div className="bg-white/5 border border-white/10 rounded-3xl p-8 mb-8">
          <h2 className="text-xl font-bold mb-6">Current Plan</h2>
          
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div>
              <div className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-400 mb-2">
                {subInfo?.plan || 'FREE'}
              </div>
              <div className="text-white/50 text-sm">
                Status: <span className={subInfo?.status === 'ACTIVE' ? 'text-green-400 font-bold' : ''}>{subInfo?.status || 'ACTIVE'}</span>
              </div>
              {subInfo?.cancelAtPeriodEnd && (
                <div className="text-red-400 text-sm font-bold mt-2">
                  Cancels at end of billing period.
                </div>
              )}
            </div>

            <div className="flex gap-4">
              {(subInfo?.plan === 'PRO' || subInfo?.plan === 'PREMIUM') && !subInfo.cancelAtPeriodEnd ? (
                <button 
                  onClick={handleCancel}
                  disabled={actionLoading}
                  className="px-6 py-3 border border-red-500/50 text-red-400 hover:bg-red-500/10 rounded-xl font-bold transition-colors"
                >
                  {actionLoading ? 'Updating...' : 'Cancel Subscription'}
                </button>
              ) : null}
              <button 
                onClick={() => window.location.href = '/pricing'}
                className="px-6 py-3 bg-blue-600 hover:bg-blue-500 rounded-xl font-bold transition-colors"
              >
                Upgrade Plan
              </button>
            </div>
          </div>
        </div>

        {/* Invoice History */}
        <div className="bg-white/5 border border-white/10 rounded-3xl p-8">
          <h2 className="text-xl font-bold mb-6">Invoice History</h2>
          
          {invoices.length === 0 ? (
            <div className="text-white/50 py-4">No billing history found.</div>
          ) : (
            <div className="space-y-4">
              <div className="flex text-xs font-bold text-white/50 uppercase tracking-widest px-4 pb-2 border-b border-white/10">
                <div className="flex-1">Date</div>
                <div className="w-24">Amount</div>
                <div className="w-24">Status</div>
                <div className="w-24 text-right">Receipt</div>
              </div>
              
              {invoices.map(inv => (
                <div key={inv.id} className="flex items-center px-4 py-4 bg-white/5 rounded-xl border border-white/5">
                  <div className="flex-1 text-sm">{new Date(inv.createdAt).toLocaleDateString()}</div>
                  <div className="w-24 font-mono font-bold text-sm">${inv.amount.toFixed(2)}</div>
                  <div className="w-24 text-sm font-bold text-green-400">{inv.status}</div>
                  <div className="w-24 text-right">
                    {inv.invoiceUrl ? (
                      <a href={inv.invoiceUrl} target="_blank" rel="noreferrer" className="text-blue-400 hover:text-blue-300 text-sm font-bold">
                        View
                      </a>
                    ) : (
                      <span className="text-white/30 text-sm">N/A</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

      </main>
    </div>
  );
}
