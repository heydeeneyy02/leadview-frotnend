import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Compass, Lock, Mail, Moon, Sun, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { LandingCard } from '../components/landing/ui';

export default function AuthPage({ initialMode = 'login' }) {
  const { login, register } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();

  const isRegister = initialMode === 'register';
  const [name, setName] = useState('');
  const [email, setEmail] = useState(isRegister ? '' : 'admin@leadfinder.com');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const redirectTo = location.state?.from?.pathname || '/dashboard';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const signedInUser = isRegister
        ? await register(name, email, password)
        : await login(email, password);
      const targetPath =
        signedInUser?.role === 'super_admin' ? '/admin' : redirectTo;
      navigate(targetPath, { replace: true });
    } catch (err) {
      setError(err.message || (isRegister ? 'Registration failed.' : 'Invalid email or password.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="landing-theme flex min-h-screen flex-col justify-between px-4 py-6 sm:px-6"
      style={{ background: 'var(--lf-grad-hero)' }}
    >
      {/* Top Bar */}
      <div className="lf-container flex items-center justify-between">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-xs font-semibold text-[var(--lf-plum-muted)] transition hover:text-[#9E2049] dark:hover:text-[#E9B9C9]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to Lead Finder</span>
        </Link>

        <button
          type="button"
          onClick={toggleTheme}
          aria-label={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--lf-border-subtle)] bg-[var(--lf-bg-card)] text-[var(--lf-plum-muted)] transition hover:border-[#9E2049] hover:text-[#9E2049] dark:hover:text-[#E9B9C9]"
        >
          {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </button>
      </div>

      {/* Centered Auth Card */}
      <div className="mx-auto my-8 w-full max-w-md">
        <LandingCard variant="elevated" className="p-6 sm:p-8">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#7D1739] text-white shadow-sm">
              <Compass className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-lg font-extrabold tracking-tight text-[var(--lf-plum-text)]">
                {isRegister ? 'Create your Lead Finder account' : 'Welcome back'}
              </h1>
              <p className="text-xs text-[var(--lf-plum-muted)]">
                {isRegister
                  ? 'Start with 500 monthly credits and automatic email discovery.'
                  : 'Sign in to access your Lead Finder workspace.'}
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            {error && (
              <div
                role="alert"
                className="rounded-xl border border-[#DC2626]/30 bg-[#FEF2F2] px-3.5 py-2.5 text-xs font-semibold text-[#B91C1C] dark:border-[#DC2626]/40 dark:bg-[#3A1422] dark:text-[#FCA5A5]"
              >
                {error}
              </div>
            )}
            {isRegister && (
              <div>
                <label
                  htmlFor="auth-name"
                  className="mb-1.5 block text-xs font-semibold text-[var(--lf-plum-text)]"
                >
                  Full Name
                </label>
                <div className="relative">
                  <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--lf-plum-muted)]" />
                  <input
                    id="auth-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Arjun Ramesh"
                    className="h-10 w-full rounded-xl border border-[var(--lf-border-subtle)] bg-[var(--lf-bg-tint)]/40 pl-9 pr-3 text-sm text-[var(--lf-plum-text)] outline-none transition focus:border-[#9E2049] focus:bg-[var(--lf-bg-card)] focus:ring-2 focus:ring-[#9E2049]/15"
                  />
                </div>
              </div>
            )}

            <div>
              <label
                htmlFor="auth-email"
                className="mb-1.5 block text-xs font-semibold text-[var(--lf-plum-text)]"
              >
                Work Email
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--lf-plum-muted)]" />
                <input
                  id="auth-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@leadfinder.com"
                  className="h-10 w-full rounded-xl border border-[var(--lf-border-subtle)] bg-[var(--lf-bg-tint)]/40 pl-9 pr-3 text-sm text-[var(--lf-plum-text)] outline-none transition focus:border-[#9E2049] focus:bg-[var(--lf-bg-card)] focus:ring-2 focus:ring-[#9E2049]/15"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="auth-password"
                className="mb-1.5 block text-xs font-semibold text-[var(--lf-plum-text)]"
              >
                Password
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--lf-plum-muted)]" />
                <input
                  id="auth-password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="h-10 w-full rounded-xl border border-[var(--lf-border-subtle)] bg-[var(--lf-bg-tint)]/40 pl-9 pr-3 text-sm text-[var(--lf-plum-text)] outline-none transition focus:border-[#9E2049] focus:bg-[var(--lf-bg-card)] focus:ring-2 focus:ring-[#9E2049]/15"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-[linear-gradient(135deg,#AD2450_0%,#7E1739_100%)] px-5 text-sm font-semibold text-white shadow-[var(--lf-shadow-cta)] transition hover:-translate-y-[1px] hover:brightness-110 active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <span>
                {submitting
                  ? 'Signing in...'
                  : isRegister
                  ? 'Create Free Account'
                  : 'Sign In to Workspace'}
              </span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          <div className="mt-5 border-t border-[var(--lf-border-subtle)] pt-4 text-center text-xs text-[var(--lf-plum-muted)]">
            {isRegister ? (
              <>
                Already have an account?{' '}
                <Link
                  to="/login"
                  className="font-semibold text-[#9E2049] hover:underline dark:text-[#E9B9C9]"
                >
                  Login
                </Link>
              </>
            ) : (
              <>
                New to Lead Finder?{' '}
                <Link
                  to="/register"
                  className="font-semibold text-[#9E2049] hover:underline dark:text-[#E9B9C9]"
                >
                  Get Started Free
                </Link>
              </>
            )}
          </div>
        </LandingCard>
      </div>

      <div className="text-center text-[11px] text-[var(--lf-plum-muted)]">
        Lead Finder • Local Business Lead Intelligence
      </div>
    </div>
  );
}
