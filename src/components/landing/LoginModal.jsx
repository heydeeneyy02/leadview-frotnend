import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Compass, Lock, Mail, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function LoginModal({ open, onClose }) {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('arjun@leadfinder.io');
  const [password, setPassword] = useState('••••••••••••');

  useEffect(() => {
    if (!open) return;
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    login(email);
    onClose();
    navigate('/dashboard');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Sign in to Lead Finder"
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-[#221016]/45 backdrop-blur-xs dark:bg-black/65"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Modal Card */}
      <div className="relative z-10 w-full max-w-md rounded-2xl border border-[#E9B9C9] bg-white p-6 shadow-[0_24px_56px_-12px_rgba(57,13,28,0.28)] dark:border-[#322d3d] dark:bg-[#1c1a22]">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#390D1C] text-[#E9B9C9]">
              <Compass className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-[#321A25] dark:text-[#f5f3f7]">
                Sign in to Lead Finder
              </h2>
              <p className="text-xs text-[#6E4E58] dark:text-[#c4bed0]">
                Access your private dashboard, leads, and CSV exports.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close login dialog"
            className="rounded-lg p-1.5 text-[#6E4E58] transition hover:bg-[#F9EDF1] hover:text-[#9E2049] dark:text-[#c4bed0] dark:hover:bg-[#24212c]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label
              htmlFor="login-email"
              className="mb-1.5 block text-xs font-semibold text-[#321A25] dark:text-[#f5f3f7]"
            >
              Work Email
            </label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6E4E58] dark:text-[#c4bed0]" />
              <input
                id="login-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@company.com"
                className="h-10 w-full rounded-xl border border-[#E9B9C9] bg-[#F9EDF1]/40 pl-9 pr-3 text-sm text-[#321A25] outline-none transition focus:border-[#9E2049] focus:bg-white focus:ring-2 focus:ring-[#9E2049]/15 dark:border-[#322d3d] dark:bg-[#24212c] dark:text-[#f5f3f7] dark:focus:border-[#E9B9C9]"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="login-password"
              className="mb-1.5 block text-xs font-semibold text-[#321A25] dark:text-[#f5f3f7]"
            >
              Password
            </label>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6E4E58] dark:text-[#c4bed0]" />
              <input
                id="login-password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="h-10 w-full rounded-xl border border-[#E9B9C9] bg-[#F9EDF1]/40 pl-9 pr-3 text-sm text-[#321A25] outline-none transition focus:border-[#9E2049] focus:bg-white focus:ring-2 focus:ring-[#9E2049]/15 dark:border-[#322d3d] dark:bg-[#24212c] dark:text-[#f5f3f7] dark:focus:border-[#E9B9C9]"
              />
            </div>
          </div>

          <button
            type="submit"
            className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-[linear-gradient(135deg,#AD2450_0%,#7E1739_100%)] px-5 text-sm font-semibold text-white shadow-[0_8px_20px_-4px_rgba(158,32,73,0.42),inset_0_1px_0_rgba(255,255,255,0.24)] transition hover:-translate-y-[1px] hover:brightness-110 active:translate-y-0"
          >
            <span>Sign In to Workspace</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
