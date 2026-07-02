import Link from 'next/link';

const FOOTER_LINKS = {
  Product: [
    { label: 'Dashboard', href: '/dashboard' },
    { label: 'Study Hub', href: '/study' },
    { label: 'AI Tutor', href: '/tutor' },
    { label: 'Leaderboard', href: '/leaderboard' },
    { label: 'Pricing', href: '/pricing' },
  ],
  Resources: [
    { label: 'Community', href: '/community' },
    { label: 'Rewards', href: '/rewards' },
    { label: 'FAQ', href: '/#faq' },
  ],
  Company: [
    { label: 'About', href: '#' },
    { label: 'Careers', href: '#' },
    { label: 'Contact', href: '#' },
  ],
  Legal: [
    { label: 'Privacy', href: '#' },
    { label: 'Terms', href: '#' },
  ],
};

export default function Footer() {
  return (
    <footer className="footer" role="contentinfo">
      <div className="container">
        <div className="footer-grid">
          <div>
            <div className="logo" style={{ marginBottom: 'var(--space-4)' }}>
              <span className="logo-accent">Deep</span>Quiz
            </div>
            <p style={{ fontSize: 14, color: 'var(--text-tertiary)', lineHeight: 1.6, maxWidth: 280 }}>
              The modern platform for mastering any subject through AI-powered quizzes and personalized learning.
            </p>
          </div>

          {Object.entries(FOOTER_LINKS).map(([title, links]) => (
            <div key={title}>
              <h4 className="footer-col-title">{title}</h4>
              <nav>
                {links.map(link => (
                  <Link key={link.label} href={link.href} className="footer-link">
                    {link.label}
                  </Link>
                ))}
              </nav>
            </div>
          ))}
        </div>

        <div className="footer-bottom">
          <span>&copy; {new Date().getFullYear()} Deep Quiz. All rights reserved.</span>
        </div>
      </div>
    </footer>
  );
}
