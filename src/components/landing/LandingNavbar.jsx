import { useEffect, useState } from 'react';
import { ArrowRight, Compass, Menu, Moon, Sun, X } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { LandingButton } from './ui';

const NAV_LINKS = [
  { label: 'Features', href: '#features' },
  { label: 'How It Works', href: '#how-it-works' },
  { label: 'Pricing', href: '#pricing' },
  { label: 'FAQ', href: '#faq' },
];

export default function LandingNavbar() {
  const { isDark, toggleTheme } = useTheme();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKey = (e) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [mobileOpen]);

  return (
    <header className="lf-nav-glass sticky top-0 z-40 w-full">
      <div className="lf-container flex h-full items-center justify-between gap-4">
        {/* Brand Logo (matches reference) */}
        <a
          href="#top"
          className="flex items-center gap-2.5 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9E2049]/40"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#7D1739] text-white shadow-sm">
            <Compass className="h-5 w-5" />
          </div>
          <span className="text-[17px] font-extrabold tracking-tight text-[var(--lf-plum-text)]">
            Lead Finder
          </span>
        </a>

        {/* Centered Nav Links */}
        <nav className="hidden items-center gap-8 md:flex" aria-label="Marketing">
          {NAV_LINKS.map((item) => (
            <a key={item.label} href={item.href} className="lf-nav-link">
              {item.label}
            </a>
          ))}
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--lf-border-subtle)] bg-[var(--lf-bg-card)] text-[var(--lf-plum-muted)] transition hover:border-[var(--lf-burgundy-rose)] hover:text-[var(--lf-burgundy-rose)] dark:hover:text-[var(--lf-rose-dusty)]"
          >
            {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          <LandingButton
            to="/login"
            variant="secondary"
            size="sm"
            className="hidden h-9 whitespace-nowrap rounded-full px-4 text-xs font-semibold text-[var(--lf-plum-text)] sm:inline-flex dark:text-[#f5f3f7]"
          >
            <span>Sign In</span>
          </LandingButton>
          <LandingButton
            to="/signup"
            variant="primary"
            size="sm"
            className="hidden whitespace-nowrap rounded-full px-4 sm:inline-flex"
          >
            <span>Get Started</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </LandingButton>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileOpen}
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--lf-border-subtle)] bg-[var(--lf-bg-card)] text-[var(--lf-plum-text)] md:hidden"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Menu */}
      {mobileOpen && (
        <div className="border-b border-[var(--lf-border-subtle)] bg-[var(--lf-bg-card)] px-5 py-4 shadow-lg md:hidden">
          <nav className="flex flex-col gap-3" aria-label="Mobile Marketing">
            {NAV_LINKS.map((item) => (
              <a
                key={item.label}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="lf-nav-link py-1 text-sm"
              >
                {item.label}
              </a>
            ))}
          </nav>
          <div className="mt-4 flex items-center gap-2.5 border-t border-[var(--lf-border-subtle)] pt-3">
            <LandingButton
              to="/login"
              variant="secondary"
              size="sm"
              className="flex-1 rounded-full text-[var(--lf-plum-text)] dark:text-[#f5f3f7]"
              onClick={() => setMobileOpen(false)}
            >
              <span>Sign In</span>
            </LandingButton>
            <LandingButton
              to="/signup"
              variant="primary"
              size="sm"
              className="flex-1 rounded-full"
              onClick={() => setMobileOpen(false)}
            >
              <span>Get Started</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </LandingButton>
          </div>
        </div>
      )}
    </header>
  );
}
