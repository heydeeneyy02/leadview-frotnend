import { useState } from 'react';
import {
  ChevronDown,
  Menu,
  User,
  LogOut,
  Settings as SettingsIcon,
  Sun,
  Moon,
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useLeads } from '../../context/LeadContext';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';
import GlobalLeadSearch from './GlobalLeadSearch';
import NotificationsPopover from './NotificationsPopover';

export default function Topbar({
  onOpenMobileSidebar,
  title = 'Lead Finder',
  subtitle = 'Find high-quality local business leads in seconds.',
}) {
  const { scoringMode, showToast } = useLeads();
  const { isDark, toggleTheme } = useTheme();
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [profileOpen, setProfileOpen] = useState(false);
  const isSuperAdmin = user?.role === 'super_admin';

  const handleSignOut = () => {
    setProfileOpen(false);
    logout();
    showToast?.('Signed out successfully.', 'success');
    navigate('/', { replace: true });
  };

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-[#E5C8D3] bg-white/95 px-4 backdrop-blur-sm transition-colors duration-200 dark:border-[#322d3d] dark:bg-[#1c1a22]/95 sm:px-6">
      {/* Left: Mobile Menu Trigger + Page Title */}
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobileSidebar}
          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#F0D5DC] text-[#221016] hover:bg-[#FDF2F4] dark:border-[#322d3d] dark:text-[#f5f3f7] dark:hover:bg-[#24212c] lg:hidden"
          aria-label="Open navigation menu"
        >
          <Menu className="h-5 w-5" />
        </button>

        <div className="min-w-0">
          <div className="flex items-center gap-2.5">
            <h1 className="truncate text-lg font-bold tracking-tight text-[#221016] dark:text-[#f5f3f7]">
              {isSuperAdmin ? 'Super Admin Console' : title}
            </h1>
            <span className="hidden rounded-full bg-[#FDF2F4] px-2.5 py-0.5 text-[11px] font-semibold text-[#8B1E3F] ring-1 ring-[#F0D5DC] dark:bg-[#24212c] dark:text-[#F7B5C3] dark:ring-[#322d3d] sm:inline-block">
              {isSuperAdmin
                ? 'Platform Owner'
                : scoringMode === 'web_designer'
                ? 'Web Designer Mode'
                : 'Agency by SEO Mode'}
            </span>
          </div>
          <p className="hidden truncate text-xs text-[#6E4E58] dark:text-[#c4bed0] sm:block">
            {isSuperAdmin
              ? 'Platform-wide analytics, user credit & plan management, and scraper logs.'
              : subtitle}
          </p>
        </div>
      </div>

      {/* Right: Global Search + Theme Toggle + Notification Bell + Profile Menu */}
      <div className="flex items-center gap-2 sm:gap-2.5">
        {/* Global Search Input (regular users only) */}
        {!isSuperAdmin && <GlobalLeadSearch />}

        {/* Day / Night Theme Toggle */}
        <button
          type="button"
          onClick={toggleTheme}
          aria-label={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          className="flex h-9 w-9 items-center justify-center rounded-full border border-[#DFBCC8] bg-white text-[#5D3F4B] transition-all duration-200 hover:border-[#9E2049] hover:bg-[#F9EDF1] hover:text-[#9E2049] hover:ring-2 hover:ring-[#E9B9C9]/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9E2049]/40 dark:border-[#322d3d] dark:bg-[#24212c] dark:text-[#F7B5C3] dark:hover:border-[#F7B5C3]/50 dark:hover:bg-[#2d2938] dark:hover:ring-[#F7B5C3]/25"
        >
          {isDark ? (
            <Sun className="h-4 w-4 transition-transform duration-200 rotate-0" />
          ) : (
            <Moon className="h-4 w-4 transition-transform duration-200 rotate-0" />
          )}
        </button>

        {/* Notification Bell */}
        <NotificationsPopover />

        {/* Profile Menu */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setProfileOpen((prev) => !prev)}
            className="flex items-center gap-2 rounded-xl border border-[#F0D5DC] bg-white py-1 pl-1.5 pr-2.5 text-left transition hover:bg-[#FDF2F4] dark:border-[#322d3d] dark:bg-[#24212c] dark:hover:bg-[#2d2938]"
          >
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#2E0B16] text-xs font-bold text-[#F7B5C3] dark:bg-[#A8284F] dark:text-white">
              {user?.initials || 'AR'}
            </div>
            <div className="hidden text-xs sm:block">
              <div className="font-semibold text-[#221016] dark:text-[#f5f3f7]">
                {user?.name || 'Arjun R.'}
              </div>
              <div className="text-[10px] text-[#6E4E58] dark:text-[#c4bed0]">
                {user?.plan || 'Pro Plan'}
              </div>
            </div>
            <ChevronDown className="h-3.5 w-3.5 text-[#6E4E58] dark:text-[#c4bed0]" />
          </button>

          {profileOpen && (
            <>
              <div
                className="fixed inset-0 z-40"
                onClick={() => setProfileOpen(false)}
                aria-hidden="true"
              />
              <div className="absolute right-0 z-50 mt-2 w-48 rounded-xl border border-[#F0D5DC] bg-white p-1.5 shadow-lg dark:border-[#322d3d] dark:bg-[#1c1a22] dark:shadow-[0_12px_32px_rgba(0,0,0,0.45)]">
                <div className="border-b border-[#F0D5DC] px-3 py-2 dark:border-[#322d3d]">
                  <p className="text-xs font-semibold text-[#221016] dark:text-[#f5f3f7]">
                    {user?.name || 'Arjun Ramesh'}
                  </p>
                  <p className="truncate text-[11px] text-[#6E4E58] dark:text-[#c4bed0]">
                    {user?.email || 'arjun@leadfinder.io'}
                  </p>
                </div>
                {!isSuperAdmin && (
                  <Link
                    to="/settings"
                    onClick={() => setProfileOpen(false)}
                    className="mt-1 flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-[#221016] hover:bg-[#FDF2F4] hover:text-[#8B1E3F] dark:text-[#f5f3f7] dark:hover:bg-[#24212c] dark:hover:text-[#F7B5C3]"
                  >
                    <SettingsIcon className="h-3.5 w-3.5" />
                    Scoring & Settings
                  </Link>
                )}
                <button
                  type="button"
                  onClick={() => setProfileOpen(false)}
                  className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-[#221016] hover:bg-[#FDF2F4] hover:text-[#8B1E3F] dark:text-[#f5f3f7] dark:hover:bg-[#24212c] dark:hover:text-[#F7B5C3]"
                >
                  <User className="h-3.5 w-3.5" />
                  Account Profile
                </button>
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-[#6E4E58] hover:bg-[#FDF2F4] hover:text-[#8B1E3F] dark:text-[#c4bed0] dark:hover:bg-[#24212c] dark:hover:text-[#F7B5C3]"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  Sign Out
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
