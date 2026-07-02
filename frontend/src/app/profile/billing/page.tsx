'use client';

import { useEffect, useState } from 'react';
import { subscriptionsAPI } from '@/lib/api';
import { Loader2, CreditCard, Clock, FileText, Settings } from 'lucide-react';

export default function BillingPage() {
  const [subInfo, setSubInfo] = useState<any>(null);
  const [invoices, setInvoices] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [portalLoading, setPortalLoading] = useState(false);

  const fetchData = async () => {
    try {
      const [info, invs] = await Promise.all([
        subscriptionsAPI.getInfo(),
        subscriptionsAPI.getInvoices()
      ]);
      setSubInfo(info);
      setInvoices(invs || []);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleManageBilling = async () => {
    setPortalLoading(true);
    try {
      const res = await subscriptionsAPI.createPortalSession();
      if (res.url) {
        window.location.href = res.url;
      }
    } catch (error) {
      console.error(error);
      setPortalLoading(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
            
      <main className="container" style={{ padding: 'var(--space-12) var(--space-4)', maxWidth: 800 }}>
        <h1 style={{ fontSize: 36, fontWeight: 800, marginBottom: 'var(--space-8)' }}>Billing & Subscription</h1>

        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: 'var(--space-20) 0' }}>
            <Loader2 style={{ width: 40, height: 40, color: 'var(--accent)', animation: 'spin 1s linear infinite' }} />
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-8)' }}>
            
            {/* Current Plan Section */}
            <section className="card" style={{ padding: 'var(--space-8)' }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', justifyItems: 'space-between', justifyContent: 'space-between', marginBottom: 'var(--space-8)', flexWrap: 'wrap', gap: 'var(--space-4)' }}>
                <div>
                  <h2 style={{ fontSize: 14, fontWeight: 700, color: 'var(--text-tertiary)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 'var(--space-2)' }}>Current Plan</h2>
                  <div style={{ display: 'flex', alignItems: 'flex-end', gap: 'var(--space-3)' }}>
                    <span style={{ fontSize: 36, fontWeight: 900, lineHeight: 1 }}>{subInfo?.plan || 'FREE'}</span>
                    <span className="badge" style={{ background: subInfo?.status === 'ACTIVE' ? 'rgba(34, 197, 94, 0.1)' : 'var(--bg-surface-3)', color: subInfo?.status === 'ACTIVE' ? 'var(--success)' : 'var(--text-tertiary)' }}>
                      {subInfo?.status || 'INACTIVE'}
                    </span>
                  </div>
                </div>
                
                <button
                  onClick={handleManageBilling}
                  disabled={portalLoading || !subInfo?.providerSubscriptionId}
                  className="btn btn-primary"
                  style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}
                >
                  {portalLoading ? <Loader2 size={20} style={{ animation: 'spin 1s linear infinite' }} /> : <Settings size={20} />}
                  Manage in Stripe
                </button>
              </div>
              
              <div className="grid-2">
                <div style={{ background: 'var(--bg-surface-2)', border: '1px solid var(--border-default)', padding: 'var(--space-4)', borderRadius: 'var(--radius-lg)', display: 'flex', alignItems: 'center', gap: 'var(--space-4)' }}>
                  <Clock size={24} style={{ color: 'var(--text-tertiary)' }} />
                  <div>
                    <p style={{ fontSize: 12, color: 'var(--text-tertiary)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 'var(--space-1)' }}>Renewal Date</p>
                    <p style={{ fontSize: 14, fontWeight: 600 }}>
                      {subInfo?.currentPeriodEnd ? new Date(subInfo.currentPeriodEnd).toLocaleDateString() : 'N/A'}
                    </p>
                  </div>
                </div>
                <div style={{ background: 'var(--bg-surface-2)', border: '1px solid var(--border-default)', padding: 'var(--space-4)', borderRadius: 'var(--radius-lg)', display: 'flex', alignItems: 'center', gap: 'var(--space-4)' }}>
                  <CreditCard size={24} style={{ color: 'var(--text-tertiary)' }} />
                  <div>
                    <p style={{ fontSize: 12, color: 'var(--text-tertiary)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 'var(--space-1)' }}>Payment Provider</p>
                    <p style={{ fontSize: 14, fontWeight: 600 }}>{subInfo?.provider || 'NONE'}</p>
                  </div>
                </div>
              </div>
            </section>

            {/* Invoices Section */}
            <section className="card" style={{ padding: 'var(--space-8)' }}>
              <h2 style={{ fontSize: 24, fontWeight: 700, marginBottom: 'var(--space-6)', display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
                <FileText size={24} style={{ color: 'var(--text-tertiary)' }} />
                Payment History
              </h2>
              
              {invoices.length === 0 ? (
                <div style={{ textAlign: 'center', padding: 'var(--space-10)', background: 'var(--bg-surface-2)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-default)' }}>
                  <p style={{ color: 'var(--text-tertiary)', fontSize: 14 }}>No payment history found.</p>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
                  {invoices.map((inv) => (
                    <div key={inv.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: 'var(--bg-surface-2)', border: '1px solid var(--border-default)', padding: 'var(--space-4)', borderRadius: 'var(--radius-lg)' }}>
                      <div>
                        <p style={{ fontWeight: 700, fontSize: 16 }}>${inv.amount.toFixed(2)} {inv.currency}</p>
                        <p style={{ fontSize: 12, color: 'var(--text-tertiary)', marginTop: 'var(--space-1)' }}>{new Date(inv.createdAt).toLocaleDateString()}</p>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-4)' }}>
                        <span className="badge" style={{ background: inv.status === 'PAID' ? 'rgba(34, 197, 94, 0.1)' : 'rgba(239, 68, 68, 0.1)', color: inv.status === 'PAID' ? 'var(--success)' : 'var(--error)' }}>
                          {inv.status}
                        </span>
                        {inv.invoiceUrl && (
                          <a href={inv.invoiceUrl} target="_blank" rel="noreferrer" style={{ color: 'var(--accent)', fontSize: 14, fontWeight: 700, textDecoration: 'none' }}>
                            Download
                          </a>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

          </div>
        )}
      </main>
    </div>
  );
}
