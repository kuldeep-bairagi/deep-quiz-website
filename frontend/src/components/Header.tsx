'use client';

import Link from 'next/link';
import { useAuth } from '../context/AuthContext';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { Menu, X, LogOut } from 'lucide-react';

const NAV_ITEMS = [
  { href: '/dashboard', label: 'Dashboard' },
  { href: '/leaderboard', label: 'Leaderboard' },
  { href: '/study', label: 'Study' },
  { href: '/community', label: 'Community' },
  { href: '/pricing', label: 'Pricing' },
];

export default function Header() {
  const { isAuthenticated, logout, user } = useAuth();
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const hideOnQuiz = pathname?.startsWith('/quiz/');
  if (hideOnQuiz) return null;

  const isActive = (href: string) => {
    if (href === '/dashboard') return pathname === '/dashboard' || pathname?.startsWith('/dashboard/');
    return pathname === href || pathname?.startsWith(href + '/');
  };

  const navItems = isAuthenticated ? NAV_ITEMS : [];

  return (
    <>
      <header className="header" role="banner">
        <div className="container header-container">
          <Link href="/" className="logo" aria-label="Deep Quiz Home">
            <span className="logo-accent">Deep</span>Quiz
          </Link>

          <nav className="nav-links" aria-label="Main navigation">
            {navItems.map(item => (
              <Link
                key={item.href}
                href={item.href}
                className={`nav-link ${isActive(item.href) ? 'nav-link-active' : ''}`}
              >
                {item.label}
              </Link>
            ))}

            {isAuthenticated && user?.role === 'ADMIN' && (
              <Link href="/admin" className={`nav-link ${isActive('/admin') ? 'nav-link-active' : ''}`}>
                Admin
              </Link>
            )}
          </nav>

          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
            {isAuthenticated ? (
              <>
                <Link
                  href={`/profile/${user?.id || ''}`}
                  className="nav-link"
                  style={{
                    width: 32,
                    height: 32,
                    borderRadius: 'var(--radius-full)',
                    background: 'var(--accent)',
                    color: '#fff',
                    fontWeight: 600,
                    fontSize: 13,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: 0,
                  }}
                  aria-label={`Profile: ${user?.firstName || 'User'}`}
                >
                  {user?.firstName?.charAt(0)?.toUpperCase() || 'U'}
                </Link>
                <button
                  onClick={logout}
                  className="btn btn-ghost btn-sm"
                  aria-label="Log out"
                >
                  <LogOut size={16} />
                </button>
              </>
            ) : (
              <>
                <Link href="/login" className="nav-link">Log in</Link>
                <Link href="/register" className="btn btn-primary btn-sm">Sign up</Link>
              </>
            )}

            <button
              className="mobile-menu-btn"
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
            >
              <Menu size={20} />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Menu */}
      {mobileOpen && (
        <>
          <div
            className="mobile-menu-overlay"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
          <div className="mobile-menu-panel" role="dialog" aria-label="Mobile navigation">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-4)' }}>
              <span className="logo">
                <span className="logo-accent">Deep</span>Quiz
              </span>
              <button
                className="mobile-menu-btn"
                onClick={() => setMobileOpen(false)}
                aria-label="Close menu"
                style={{ display: 'flex' }}
              >
                <X size={20} />
              </button>
            </div>

            <nav style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-1)' }}>
              {isAuthenticated ? (
                <>
                  {NAV_ITEMS.map(item => (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={`nav-link ${isActive(item.href) ? 'nav-link-active' : ''}`}
                      onClick={() => setMobileOpen(false)}
                    >
                      {item.label}
                    </Link>
                  ))}
                  {user?.role === 'ADMIN' && (
                    <Link href="/admin" className="nav-link" onClick={() => setMobileOpen(false)}>
                      Admin
                    </Link>
                  )}
                  <div style={{ borderTop: '1px solid var(--border-default)', margin: 'var(--space-3) 0' }} />
                  <button onClick={() => { logout(); setMobileOpen(false); }} className="nav-link" style={{ border: 'none', background: 'none', cursor: 'pointer', textAlign: 'left', width: '100%' }}>
                    Log out
                  </button>
                </>
              ) : (
                <>
                  <Link href="/login" className="nav-link" onClick={() => setMobileOpen(false)}>Log in</Link>
                  <Link href="/register" className="btn btn-primary" onClick={() => setMobileOpen(false)} style={{ marginTop: 'var(--space-2)' }}>Sign up</Link>
                </>
              )}
            </nav>
          </div>
        </>
      )}
    </>
  );
}
