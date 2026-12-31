import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  Activity,
  Database,
  LayoutDashboard,
  Users,
  Search,
  Bookmark,
  FileSpreadsheet,
  History,
  Settings,
  HelpCircle,
  Compass,
  LogOut,
  PanelLeftClose,
  PanelLeftOpen,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useLeads } from '../../context/LeadContext';
import CreditsCard from './CreditsCard';

export default function Sidebar({
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
}) {
  const { leads, creditsLeft, totalCredits, showToast } = useLeads();
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const isSuperAdmin = user?.role === 'super_admin';

  const handleSignOut = () => {
    logout();
    onCloseMobile?.();
    showToast?.('Signed out successfully.', 'success');
    navigate('/', { replace: true });
  };

  const navItems = isSuperAdmin
    ? [
        { to: '/admin', label: 'Overview', icon: Activity, tabId: 'overview' },
        { to: '/admin?tab=users', label: 'Users & Admins', icon: Users, tabId: 'users' },
        { to: '/admin?tab=scans', label: 'Scan Logs', icon: Database, tabId: 'scans' },
      ]
    : [
        { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, end: true },
        { to: '/search', label: 'Search', icon: Search },
        { to: '/leads', label: 'Leads', icon: Users, badge: leads.length },
        { to: '/exports', label: 'CSV Exports', icon: FileSpreadsheet },
        { to: '/saved-lists', label: 'Saved Lists', icon: Bookmark },
        { to: '/history', label: 'Search History', icon: History },
        { to: '/settings', label: 'Settings', icon: Settings },
      ];

  const currentAdminTab =
    new URLSearchParams(location.search).get('tab') || 'overview';

  const renderNavLink = (item) => {
    const Icon = item.icon;
    const isAdminItemActive =
      isSuperAdmin && item.tabId
        ? location.pathname === '/admin' && currentAdminTab === item.tabId
        : undefined;

    return (
      <NavLink
        key={item.to}
        to={item.to}
        end={item.end}
        onClick={onCloseMobile}
        title={collapsed ? item.label : undefined}
        className={({ isActive }) => {
          const active = isAdminItemActive !== undefined ? isAdminItemActive : isActive;
          return [
            'group relative flex items-center gap-2.5 rounded-xl px-3 py-2 text-[13px] font-medium transition-all duration-150',
            collapsed ? 'justify-center px-2' : '',
            active
              ? 'bg-[#8B1E3F] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.14),0_4px_12px_rgba(0,0,0,0.2)] dark:bg-[#A8284F]'
              : 'text-white/75 hover:bg-white/[0.08] hover:text-white',
          ].join(' ');
        }}
      >
        {({ isActive }) => {
          const active = isAdminItemActive !== undefined ? isAdminItemActive : isActive;
          return (
            <>
              {active && !collapsed && (
                <span
                  aria-hidden="true"
                  className="absolute left-0 top-1/2 h-5 w-[3px] -translate-y-1/2 rounded-r-full bg-[#F7B5C3]"
                />
              )}
              <Icon
                className={[
                  'h-[17px] w-[17px] shrink-0 transition-colors',
                  active ? 'text-[#F7B5C3]' : 'text-white/65 group-hover:text-[#F7B5C3]',
                ].join(' ')}
              />
              {!collapsed && (
                <>
                  <span className="flex-1 truncate">{item.label}</span>
                  {item.badge !== undefined && (
                    <span
                      className={[
                        'rounded-full px-2 py-0.5 text-[10px] font-bold tabular-nums',
                        active
                          ? 'bg-white/20 text-white'
                          : 'bg-white/10 text-[#F7B5C3]',
                      ].join(' ')}
                    >
                      {item.badge}
                    </span>
                  )}
                </>
              )}
            </>
          );
        }}
      </NavLink>
    );
  };

  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-[#221016]/50 backdrop-blur-[1px] lg:hidden"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}

      <aside
        className={[
          'fixed inset-y-0 left-0 z-50 flex flex-col bg-gradient-to-b from-[#350D19] via-[#2E0B16] to-[#20060E] text-white transition-all duration-200 dark:border-r dark:border-white/10 dark:from-[#1b1218] dark:via-[#161015] dark:to-[#120d11]',
          collapsed ? 'w-[72px]' : 'w-[220px]',
          mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0',
        ].join(' ')}
      >
        {/* Brand Header — stacks cleanly when collapsed */}
        <div
          className={[
            'border-b border-white/10 transition-all',
            collapsed
              ? 'flex flex-col items-center gap-2 px-2 py-3'
              : 'flex h-16 items-center justify-between px-3.5',
          ].join(' ')}
        >
          <div className="flex items-center gap-2 overflow-hidden">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#8B1E3F] text-[#F7B5C3] shadow-inner dark:bg-[#A8284F]">
              <Compass className="h-4 w-4" />
            </div>
            {!collapsed && (
              <div className="flex items-baseline gap-1 truncate">
                <span className="text-[15px] font-bold tracking-tight text-white">
                  LeadFinder
                </span>
                <span className="rounded bg-white/10 px-1.5 py-0.5 text-[9px] font-bold tracking-wider text-[#F7B5C3]">
                  TOOL
                </span>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={onToggleCollapse}
            className="hidden h-7 w-7 items-center justify-center rounded-lg text-white/65 transition-colors hover:bg-white/10 hover:text-white lg:inline-flex"
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? (
              <PanelLeftOpen className="h-4 w-4" />
            ) : (
              <PanelLeftClose className="h-4 w-4" />
            )}
          </button>

          <button
            type="button"
            onClick={onCloseMobile}
            className="rounded-lg p-1.5 text-white/70 hover:bg-white/10 hover:text-white lg:hidden"
            aria-label="Close navigation menu"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Main Navigation */}
        <nav className="flex-1 space-y-1 overflow-y-auto px-2.5 py-4" aria-label="Primary">
          {navItems.map(renderNavLink)}
        </nav>

        {/* Bottom Section: Help & Support + CreditsCard (hidden for Super Admin) */}
        <div className="space-y-2.5 border-t border-white/10 p-2.5">
          {!isSuperAdmin && (
            <>
              {renderNavLink({
                to: '/help',
                label: 'Help & Support',
                icon: HelpCircle,
              })}

              <CreditsCard
                creditsLeft={creditsLeft}
                totalCredits={totalCredits}
                collapsed={collapsed}
              />
            </>
          )}

          <button
            type="button"
            onClick={handleSignOut}
            title={collapsed ? 'Sign Out' : undefined}
            aria-label="Sign Out"
            className={[
              'flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-[13px] font-medium text-white/75 transition-colors hover:bg-rose-500/10 hover:text-rose-200',
              collapsed ? 'justify-center px-2' : '',
            ].join(' ')}
          >
            <LogOut className="h-[17px] w-[17px] shrink-0" />
            {!collapsed && <span>Sign Out</span>}
          </button>
        </div>
      </aside>
    </>
  );
}
