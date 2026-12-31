import { lazy, Suspense, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AlertCircle, CheckCircle2, X } from 'lucide-react';
import { LeadProvider, useLeads } from './context/LeadContext';
import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import Sidebar from './components/layout/Sidebar';
import Topbar from './components/layout/Topbar';
import FloatingAIBot from './components/FloatingAIBot';

const LandingPage = lazy(() => import('./pages/LandingPage'));
const AuthPage = lazy(() => import('./pages/AuthPage'));
const DashboardPage = lazy(() => import('./pages/DashboardPage'));
const LeadsPage = lazy(() => import('./pages/LeadsPage'));
const SearchPage = lazy(() => import('./pages/SearchPage'));
const SavedListsPage = lazy(() => import('./pages/SavedListsPage'));
const ExportsPage = lazy(() => import('./pages/ExportsPage'));
const HistoryPage = lazy(() => import('./pages/HistoryPage'));
const SettingsPage = lazy(() => import('./pages/SettingsPage'));
const HelpPage = lazy(() => import('./pages/HelpPage'));
const SuperAdminPage = lazy(() => import('./pages/SuperAdminPage'));

function RouteFallback() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#FBF4F6] text-xs font-semibold text-[#6E4E58] dark:bg-[#141318] dark:text-[#c4bed0]">
      Loading Lead Finder...
    </div>
  );
}

const ROUTE_META = {
  '/dashboard': {
    title: 'Lead Finder',
    subtitle: 'Find high-quality local business leads in seconds.',
  },
  '/leads': {
    title: 'All Leads',
    subtitle: 'Review, filter, and update outreach status across saved leads.',
  },
  '/search': {
    title: 'Lead Search',
    subtitle: 'Build targeted local discovery queries and launch presets.',
  },
  '/saved-lists': {
    title: 'Saved Lists',
    subtitle: 'Manage curated prospect segments and export lists.',
  },
  '/exports': {
    title: 'CSV Exports',
    subtitle: 'Download filtered lead datasets and review export history.',
  },
  '/history': {
    title: 'Search History',
    subtitle: 'Revisit and restore any past discovery run.',
  },
  '/settings': {
    title: 'Settings',
    subtitle: 'Configure dynamic lead scoring and monthly credit preferences.',
  },
  '/help': {
    title: 'Help & Support',
    subtitle: 'Quick guides, FAQs, keyboard shortcuts, and direct support for LeadFinder.',
  },
  '/admin': {
    title: 'Super Admin',
    subtitle: 'Platform-wide analytics, user credit & plan management, and scraper logs.',
  },
};

function ToastBanner() {
  const { toast, dismissToast } = useLeads();
  if (!toast) return null;

  const isError = toast.type === 'error';

  return (
    <div className="fixed bottom-5 right-5 z-50 flex max-w-sm items-start gap-2.5 rounded-xl border px-4 py-3 text-xs font-medium shadow-lg backdrop-blur-sm transition-all dark:shadow-[0_12px_32px_rgba(0,0,0,0.5)] bg-white text-[#221016] border-[#F0D5DC] dark:bg-[#1c1a22] dark:text-[#f5f3f7] dark:border-[#322d3d]">
      {isError ? (
        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#8B1E3F] dark:text-[#F7B5C3]" />
      ) : (
        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#10B981]" />
      )}
      <span className="flex-1 leading-relaxed">{toast.message}</span>
      <button
        type="button"
        onClick={dismissToast}
        aria-label="Dismiss notification"
        className="rounded-md p-0.5 text-[#6E4E58] hover:bg-[#FDF2F4] hover:text-[#8B1E3F] dark:text-[#c4bed0] dark:hover:bg-[#24212c]"
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}

function AppShell() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const { user } = useAuth();
  const isSuperAdmin = user?.role === 'super_admin';
  const meta = ROUTE_META[location.pathname] || ROUTE_META['/dashboard'];

  if (isSuperAdmin && location.pathname !== '/admin') {
    return <Navigate to="/admin" replace />;
  }

  return (
    <div className="min-h-screen w-full overflow-x-clip bg-[#FBF4F6] text-[#221016] transition-colors duration-200 dark:bg-[#141318] dark:text-[#f5f3f7]">
      <Sidebar
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />

      <div
        className={[
          'flex min-h-screen min-w-0 flex-col transition-all duration-200',
          sidebarCollapsed ? 'lg:pl-[72px]' : 'lg:pl-[220px]',
        ].join(' ')}
      >
        <Topbar
          title={meta.title}
          subtitle={meta.subtitle}
          onOpenMobileSidebar={() => setMobileOpen(true)}
        />

        <main className="min-w-0 flex-1 px-4 py-5 sm:px-5">
          <Routes>
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/leads" element={<LeadsPage />} />
            <Route path="/search" element={<SearchPage />} />
            <Route path="/saved-lists" element={<SavedListsPage />} />
            <Route path="/exports" element={<ExportsPage />} />
            <Route path="/history" element={<HistoryPage />} />
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="/help" element={<HelpPage />} />
            <Route
              path="/admin"
              element={
                <SuperAdminRoute>
                  <SuperAdminPage />
                </SuperAdminRoute>
              }
            />
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </main>
      </div>

      {!isSuperAdmin && <FloatingAIBot />}
      <ToastBanner />
    </div>
  );
}

function RequireAuth({ children }) {
  const { isAuthenticated } = useAuth();
  const location = useLocation();
  if (!isAuthenticated) {
    return <Navigate to="/" state={{ from: location }} replace />;
  }
  return children;
}

function SuperAdminRoute({ children }) {
  const { user, isAuthenticated } = useAuth();
  if (!isAuthenticated) {
    return <Navigate to="/" replace />;
  }
  if (user?.role !== 'super_admin') {
    return <Navigate to="/dashboard" replace />;
  }
  return children;
}

function RedirectIfAuthenticated({ children }) {
  const { user, isAuthenticated } = useAuth();
  if (isAuthenticated) {
    return (
      <Navigate
        to={user?.role === 'super_admin' ? '/admin' : '/dashboard'}
        replace
      />
    );
  }
  return children;
}

export default function App() {
  return (
    <BrowserRouter>
      <ThemeProvider>
        <AuthProvider>
          <Suspense fallback={<RouteFallback />}>
            <Routes>
              <Route path="/" element={<LandingPage />} />
              <Route
                path="/login"
                element={
                  <RedirectIfAuthenticated>
                    <AuthPage key="login" initialMode="login" />
                  </RedirectIfAuthenticated>
                }
              />
              <Route
                path="/signup"
                element={
                  <RedirectIfAuthenticated>
                    <AuthPage key="signup" initialMode="register" />
                  </RedirectIfAuthenticated>
                }
              />
              <Route
                path="/register"
                element={
                  <RedirectIfAuthenticated>
                    <AuthPage key="register" initialMode="register" />
                  </RedirectIfAuthenticated>
                }
              />
              <Route
                path="/*"
                element={
                  <RequireAuth>
                    <LeadProvider>
                      <AppShell />
                    </LeadProvider>
                  </RequireAuth>
                }
              />
            </Routes>
          </Suspense>
        </AuthProvider>
      </ThemeProvider>
    </BrowserRouter>
  );
}
