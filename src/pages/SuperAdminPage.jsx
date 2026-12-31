import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion, MotionConfig } from 'framer-motion';
import {
  Activity,
  Ban,
  CheckCircle2,
  Database,
  MailCheck,
  RefreshCw,
  Search,
  Shield,
  SlidersHorizontal,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useLeads } from '../context/LeadContext';
import CustomSelect from '../components/common/CustomSelect';

const TABS = [
  { id: 'overview', label: 'Overview', icon: Activity },
  { id: 'users', label: 'Users', icon: Users },
  { id: 'scans', label: 'Scan Logs', icon: Database },
];

const PLAN_OPTIONS = [
  { value: 'Free', label: 'Free (100 credits)', dotColor: '#6E4E58' },
  { value: 'Pro', label: 'Pro (500 credits)', dotColor: '#8B1E3F' },
  { value: 'Agency', label: 'Agency (2,000 credits)', dotColor: '#0f766e' },
];

function formatDateTime(iso) {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return String(iso);
  return d.toLocaleString([], {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function RoleBadge({ role }) {
  if (role === 'super_admin') {
    return (
      <span className="inline-flex items-center gap-1 rounded-md border border-[#F7B5C3] bg-[#FCE7EC] px-2 py-0.5 text-[11px] font-bold text-[#8B1E3F] dark:border-[#6E263D] dark:bg-[#3A1422] dark:text-[#F7B5C3]">
        <Shield className="h-3 w-3" />
        Super Admin
      </span>
    );
  }
  if (role === 'admin') {
    return (
      <span className="inline-flex items-center rounded-md border border-indigo-200 bg-indigo-50 px-2 py-0.5 text-[11px] font-semibold text-indigo-700 dark:border-indigo-500/30 dark:bg-indigo-500/15 dark:text-indigo-300">
        Admin
      </span>
    );
  }
  return (
    <span className="inline-flex items-center rounded-md border border-[#E5C8D3] bg-[#FBF4F6] px-2 py-0.5 text-[11px] font-medium text-[#5D3F4B] dark:border-[#322d3d] dark:bg-[#24212c] dark:text-[#c4bed0]">
      User
    </span>
  );
}

export default function SuperAdminPage() {
  const { user: currentUser } = useAuth();
  const { showToast } = useLeads();
  const [searchParams, setSearchParams] = useSearchParams();

  const tabParam = searchParams.get('tab');
  const activeTab = TABS.some((t) => t.id === tabParam) ? tabParam : 'overview';
  const setActiveTab = (tabId) => {
    if (tabId === 'overview') {
      setSearchParams({});
    } else {
      setSearchParams({ tab: tabId });
    }
  };
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [stats, setStats] = useState({
    total_users: 0,
    active_users: 0,
    total_leads: 0,
    total_scans: 0,
    emails_discovered: 0,
    email_discovery_rate: 0,
    total_credits_used: 0,
  });
  const [users, setUsers] = useState([]);
  const [scans, setScans] = useState([]);
  const [userSearch, setUserSearch] = useState('');

  // Modals state
  const [creditsModalUser, setCreditsModalUser] = useState(null);
  const [creditsLimitInput, setCreditsLimitInput] = useState('500');
  const [resetUsedChecked, setResetUsedChecked] = useState(false);
  const [savingAction, setSavingAction] = useState(false);

  const [deleteModalUser, setDeleteModalUser] = useState(null);

  const loadAllAdminData = useCallback(
    async (silent = false) => {
      if (silent) setRefreshing(true);
      else setLoading(true);
      try {
        const [statsRes, usersRes, scansRes] = await Promise.all([
          api.getAdminStats(),
          api.getAdminUsers(),
          api.getAdminScans(),
        ]);
        setStats(statsRes);
        setUsers(usersRes);
        setScans(scansRes);
      } catch (err) {
        showToast(err.message || 'Failed to load Super Admin data.', 'error');
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [showToast]
  );

  useEffect(() => {
    loadAllAdminData(false);
  }, [loadAllAdminData]);

  const filteredUsers = useMemo(() => {
    const q = userSearch.trim().toLowerCase();
    if (!q) return users;
    return users.filter(
      (u) =>
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.plan.toLowerCase().includes(q)
    );
  }, [users, userSearch]);

  const openCreditsModal = (u) => {
    setCreditsModalUser(u);
    setCreditsLimitInput(String(u.credits_limit ?? 500));
    setResetUsedChecked(false);
  };

  const handleSaveCredits = async (e) => {
    e.preventDefault();
    if (!creditsModalUser || savingAction) return;
    const parsedLimit = Number(creditsLimitInput);
    if (!Number.isFinite(parsedLimit) || parsedLimit < 0) {
      showToast('Please enter a valid non-negative credit limit.', 'error');
      return;
    }

    setSavingAction(true);
    try {
      const updated = await api.updateAdminUserCredits(creditsModalUser.id, {
        credits_limit: Math.round(parsedLimit),
        reset_used: resetUsedChecked,
      });
      setUsers((prev) => prev.map((u) => (u.id === updated.id ? updated : u)));
      setCreditsModalUser(null);
      showToast(`Updated credits for ${updated.email}.`, 'success');
      loadAllAdminData(true);
    } catch (err) {
      showToast(err.message || 'Failed to update user credits.', 'error');
    } finally {
      setSavingAction(false);
    }
  };

  const handlePlanChange = async (targetUser, newPlan) => {
    if (!newPlan || targetUser.plan === newPlan) return;
    try {
      const updated = await api.updateAdminUserPlan(targetUser.id, newPlan);
      setUsers((prev) => prev.map((u) => (u.id === updated.id ? updated : u)));
      showToast(`Updated ${updated.email} to ${updated.plan}.`, 'success');
      loadAllAdminData(true);
    } catch (err) {
      showToast(err.message || 'Failed to update plan.', 'error');
    }
  };

  const handleToggleStatus = async (targetUser) => {
    const nextActive = !targetUser.is_active;
    try {
      const updated = await api.updateAdminUserStatus(targetUser.id, nextActive);
      setUsers((prev) => prev.map((u) => (u.id === updated.id ? updated : u)));
      showToast(
        `${updated.email} is now ${updated.is_active ? 'Active' : 'Suspended'}.`,
        'success'
      );
      loadAllAdminData(true);
    } catch (err) {
      showToast(err.message || 'Failed to update user status.', 'error');
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteModalUser || savingAction) return;
    setSavingAction(true);
    try {
      await api.deleteAdminUser(deleteModalUser.id);
      const deletedEmail = deleteModalUser.email;
      setUsers((prev) => prev.filter((u) => u.id !== deleteModalUser.id));
      setDeleteModalUser(null);
      showToast(`Deleted user ${deletedEmail} and associated records.`, 'success');
      loadAllAdminData(true);
    } catch (err) {
      showToast(err.message || 'Failed to delete user.', 'error');
    } finally {
      setSavingAction(false);
    }
  };

  const isSelf = (u) =>
    u.email?.toLowerCase() === currentUser?.email?.toLowerCase();

  const kpiCards = [
    {
      label: 'Total Users',
      value: stats.total_users,
      sub: `${stats.active_users} active accounts`,
      icon: Users,
      tone: 'bg-[#F9EDF1] text-[#8B1E3F] dark:bg-[#2A1019] dark:text-[#F7B5C3]',
    },
    {
      label: 'Total Leads',
      value: stats.total_leads,
      sub: `${stats.total_credits_used} platform credits used`,
      icon: Database,
      tone: 'bg-indigo-50 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300',
    },
    {
      label: 'Total Scans',
      value: stats.total_scans,
      sub: 'Across all user workspaces',
      icon: Activity,
      tone: 'bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300',
    },
    {
      label: 'Email Discovery Rate',
      value: `${stats.email_discovery_rate}%`,
      sub: `${stats.emails_discovered} verified emails found`,
      icon: MailCheck,
      tone: 'bg-[#ECFDF5] text-[#047857] dark:bg-[#0E261E] dark:text-[#34D399]',
    },
  ];

  return (
    <MotionConfig reducedMotion="user">
      <div className="w-full max-w-full min-w-0 space-y-5">
        {/* Top Tab Navigation + Refresh */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E5C8D3] bg-white px-4 py-3 shadow-[0_1px_2px_rgba(57,13,28,0.04),0_6px_20px_rgba(57,13,28,0.04)] dark:border-[#322d3d] dark:bg-[#1c1a22]">
          <div className="flex flex-wrap items-center gap-1.5">
            {TABS.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={[
                    'inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold transition',
                    active
                      ? 'bg-[#8B1E3F] text-white shadow-sm dark:bg-[#AD2B52]'
                      : 'text-[#5D3F4B] hover:bg-[#FDF2F4] hover:text-[#8B1E3F] dark:text-[#c4bed0] dark:hover:bg-[#24212c] dark:hover:text-[#F7B5C3]',
                  ].join(' ')}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => loadAllAdminData(true)}
            disabled={refreshing}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#E5C8D3] bg-[#FBF4F6] px-3 py-2 text-xs font-semibold text-[#5D3F4B] transition hover:border-[#8B1E3F] hover:text-[#8B1E3F] disabled:opacity-50 dark:border-[#322d3d] dark:bg-[#24212c] dark:text-[#c4bed0] dark:hover:border-[#F7B5C3]/50 dark:hover:text-[#F7B5C3]"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
        </div>

        {loading ? (
          <div className="rounded-2xl border border-[#E5C8D3] bg-white p-10 text-center text-xs font-semibold text-[#6E4E58] dark:border-[#322d3d] dark:bg-[#1c1a22] dark:text-[#c4bed0]">
            Loading Super Admin telemetry...
          </div>
        ) : (
          <>
            {/* TAB 1: OVERVIEW */}
            {activeTab === 'overview' && (
              <div className="space-y-5">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                  {kpiCards.map((card, idx) => {
                    const Icon = card.icon;
                    return (
                      <motion.div
                        key={card.label}
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.25, delay: idx * 0.05 }}
                        className="rounded-2xl border border-[#E5C8D3] bg-white p-5 shadow-[0_1px_2px_rgba(57,13,28,0.04),0_8px_24px_rgba(57,13,28,0.04)] dark:border-[#322d3d] dark:bg-[#1c1a22]"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <div className="text-xs font-semibold text-[#6E4E58] dark:text-[#948ca3]">
                              {card.label}
                            </div>
                            <div className="mt-2 text-2xl font-extrabold tabular-nums text-[#221016] dark:text-[#f5f3f7]">
                              {card.value}
                            </div>
                            <div className="mt-1 text-[11px] text-[#8A6572] dark:text-[#c4bed0]">
                              {card.sub}
                            </div>
                          </div>
                          <div
                            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${card.tone}`}
                          >
                            <Icon className="h-5 w-5" />
                          </div>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>

                {/* Recent Signups + Recent Scans */}
                <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
                  <div className="rounded-2xl border border-[#E5C8D3] bg-white p-5 shadow-xs dark:border-[#322d3d] dark:bg-[#1c1a22]">
                    <div className="mb-3 flex items-center justify-between">
                      <h3 className="text-sm font-bold text-[#221016] dark:text-[#f5f3f7]">
                        Recent Signups
                      </h3>
                      <button
                        type="button"
                        onClick={() => setActiveTab('users')}
                        className="text-xs font-semibold text-[#8B1E3F] hover:underline dark:text-[#F7B5C3]"
                      >
                        Manage all &rarr;
                      </button>
                    </div>
                    {users.length === 0 ? (
                      <p className="py-6 text-center text-xs text-[#6E4E58] dark:text-[#948ca3]">
                        No users found.
                      </p>
                    ) : (
                      <div className="divide-y divide-[#F0D5DC]/70 dark:divide-[#322d3d]">
                        {users.slice(0, 5).map((u) => (
                          <div
                            key={u.id}
                            className="flex items-center justify-between gap-3 py-2.5 text-xs"
                          >
                            <div className="min-w-0">
                              <div className="truncate font-semibold text-[#221016] dark:text-[#f5f3f7]">
                                {u.name}
                              </div>
                              <div className="truncate text-[11px] text-[#6E4E58] dark:text-[#948ca3]">
                                {u.email}
                              </div>
                            </div>
                            <div className="flex shrink-0 items-center gap-2">
                              <RoleBadge role={u.role} />
                              <span className="text-[11px] tabular-nums text-[#6E4E58] dark:text-[#c4bed0]">
                                {u.leads_count} leads
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="rounded-2xl border border-[#E5C8D3] bg-white p-5 shadow-xs dark:border-[#322d3d] dark:bg-[#1c1a22]">
                    <div className="mb-3 flex items-center justify-between">
                      <h3 className="text-sm font-bold text-[#221016] dark:text-[#f5f3f7]">
                        Recent Scans
                      </h3>
                      <button
                        type="button"
                        onClick={() => setActiveTab('scans')}
                        className="text-xs font-semibold text-[#8B1E3F] hover:underline dark:text-[#F7B5C3]"
                      >
                        View all logs &rarr;
                      </button>
                    </div>
                    {scans.length === 0 ? (
                      <p className="py-6 text-center text-xs text-[#6E4E58] dark:text-[#948ca3]">
                        No scans recorded yet.
                      </p>
                    ) : (
                      <div className="divide-y divide-[#F0D5DC]/70 dark:divide-[#322d3d]">
                        {scans.slice(0, 5).map((s) => (
                          <div
                            key={s.id}
                            className="flex items-center justify-between gap-3 py-2.5 text-xs"
                          >
                            <div className="min-w-0">
                              <div className="truncate font-semibold text-[#221016] dark:text-[#f5f3f7]">
                                {s.business_type} • {(s.cities || []).join(', ') || 'Any City'}
                              </div>
                              <div className="truncate text-[11px] text-[#6E4E58] dark:text-[#948ca3]">
                                {s.user_email} • {formatDateTime(s.created_at)}
                              </div>
                            </div>
                            <span className="shrink-0 rounded-full bg-[#ECFDF5] px-2.5 py-0.5 text-[11px] font-semibold text-[#047857] dark:bg-[#0E261E] dark:text-[#34D399]">
                              {s.results_count} results
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* TAB 2: USERS */}
            {activeTab === 'users' && (
              <div className="rounded-2xl border border-[#E5C8D3] bg-white shadow-xs dark:border-[#322d3d] dark:bg-[#1c1a22]">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#F0D5DC] px-5 py-4 dark:border-[#322d3d]">
                  <div>
                    <h3 className="text-sm font-bold text-[#221016] dark:text-[#f5f3f7]">
                      User Management ({filteredUsers.length})
                    </h3>
                    <p className="text-xs text-[#6E4E58] dark:text-[#948ca3]">
                      Manage plans, monthly credit quotas, account status, and workspace deletions.
                    </p>
                  </div>

                  <div className="relative w-full sm:w-64">
                    <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#6E4E58] dark:text-[#948ca3]" />
                    <input
                      type="text"
                      value={userSearch}
                      onChange={(e) => setUserSearch(e.target.value)}
                      placeholder="Search name or email..."
                      className="h-9 w-full rounded-xl border border-[#E5C8D3] bg-[#FBF4F6] pl-8 pr-3 text-xs text-[#221016] placeholder-[#8A6572] outline-none transition focus:border-[#8B1E3F] focus:bg-white dark:border-[#322d3d] dark:bg-[#18161d] dark:text-[#f5f3f7] dark:placeholder-[#948ca3] dark:focus:border-[#F7B5C3]"
                    />
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full min-w-[820px] text-left text-xs">
                    <thead>
                      <tr className="border-b border-[#F0D5DC] bg-[#FCF7F8] text-[11px] font-bold uppercase tracking-wider text-[#6E4E58] dark:border-[#322d3d] dark:bg-[#141318] dark:text-[#948ca3]">
                        <th className="px-4 py-3">User</th>
                        <th className="px-3 py-3">Role</th>
                        <th className="px-3 py-3">Plan</th>
                        <th className="px-3 py-3">Credits</th>
                        <th className="px-3 py-3">Leads</th>
                        <th className="px-3 py-3">Status</th>
                        <th className="px-4 py-3 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#F0D5DC]/60 dark:divide-[#322d3d]/70">
                      {filteredUsers.length === 0 ? (
                        <tr>
                          <td
                            colSpan={7}
                            className="px-4 py-8 text-center text-xs text-[#6E4E58] dark:text-[#948ca3]"
                          >
                            No users match your search.
                          </td>
                        </tr>
                      ) : (
                        filteredUsers.map((u) => {
                          const selfRow = isSelf(u);
                          const planValue = PLAN_OPTIONS.some(
                            (p) => p.value.toLowerCase() === u.plan.toLowerCase()
                          )
                            ? PLAN_OPTIONS.find(
                                (p) => p.value.toLowerCase() === u.plan.toLowerCase()
                              ).value
                            : u.plan;

                          return (
                            <tr
                              key={u.id}
                              className="transition hover:bg-[#FDF2F4]/60 dark:hover:bg-[#24212c]/60"
                            >
                              <td className="px-4 py-3">
                                <div className="font-semibold text-[#221016] dark:text-[#f5f3f7]">
                                  {u.name}
                                </div>
                                <div className="text-[11px] text-[#6E4E58] dark:text-[#948ca3]">
                                  {u.email}
                                </div>
                              </td>
                              <td className="px-3 py-3">
                                <RoleBadge role={u.role} />
                              </td>
                              <td className="px-3 py-3">
                                <div className="w-40">
                                  <CustomSelect
                                    value={planValue}
                                    onChange={(val) => handlePlanChange(u, val)}
                                    options={
                                      PLAN_OPTIONS.some((o) => o.value === planValue)
                                        ? PLAN_OPTIONS
                                        : [
                                            ...PLAN_OPTIONS,
                                            { value: planValue, label: planValue },
                                          ]
                                    }
                                  />
                                </div>
                              </td>
                              <td className="px-3 py-3 tabular-nums font-medium text-[#221016] dark:text-[#f5f3f7]">
                                {u.credits_used} / {u.credits_limit}
                              </td>
                              <td className="px-3 py-3 tabular-nums font-semibold text-[#221016] dark:text-[#f5f3f7]">
                                {u.leads_count}
                              </td>
                              <td className="px-3 py-3">
                                {u.is_active ? (
                                  <span className="inline-flex items-center gap-1 rounded-full bg-[#ECFDF5] px-2.5 py-0.5 text-[11px] font-semibold text-[#047857] dark:bg-[#0E261E] dark:text-[#34D399]">
                                    <CheckCircle2 className="h-3 w-3" />
                                    Active
                                  </span>
                                ) : (
                                  <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2.5 py-0.5 text-[11px] font-semibold text-rose-700 dark:bg-rose-500/15 dark:text-rose-300">
                                    <Ban className="h-3 w-3" />
                                    Suspended
                                  </span>
                                )}
                              </td>
                              <td className="px-4 py-3 text-right">
                                <div className="inline-flex items-center gap-1.5">
                                  <button
                                    type="button"
                                    onClick={() => openCreditsModal(u)}
                                    title="Edit Credits"
                                    className="inline-flex items-center gap-1 rounded-lg border border-[#E5C8D3] bg-white px-2.5 py-1.5 text-[11px] font-semibold text-[#5D3F4B] transition hover:border-[#8B1E3F] hover:text-[#8B1E3F] dark:border-[#322d3d] dark:bg-[#24212c] dark:text-[#c4bed0] dark:hover:border-[#F7B5C3]/50 dark:hover:text-[#F7B5C3]"
                                  >
                                    <SlidersHorizontal className="h-3 w-3" />
                                    <span>Credits</span>
                                  </button>

                                  <button
                                    type="button"
                                    disabled={selfRow}
                                    onClick={() => handleToggleStatus(u)}
                                    title={
                                      selfRow
                                        ? 'Cannot suspend your own account'
                                        : u.is_active
                                        ? 'Suspend user'
                                        : 'Activate user'
                                    }
                                    className="inline-flex items-center gap-1 rounded-lg border border-[#E5C8D3] bg-white px-2.5 py-1.5 text-[11px] font-semibold text-[#5D3F4B] transition hover:border-amber-500 hover:text-amber-700 disabled:cursor-not-allowed disabled:opacity-40 dark:border-[#322d3d] dark:bg-[#24212c] dark:text-[#c4bed0] dark:hover:text-amber-300"
                                  >
                                    <Ban className="h-3 w-3" />
                                    <span>{u.is_active ? 'Suspend' : 'Activate'}</span>
                                  </button>

                                  <button
                                    type="button"
                                    disabled={selfRow}
                                    onClick={() => setDeleteModalUser(u)}
                                    title={
                                      selfRow
                                        ? 'Cannot delete your own account'
                                        : 'Delete user'
                                    }
                                    className="inline-flex items-center justify-center rounded-lg border border-[#E5C8D3] bg-white p-1.5 text-[#8B1E3F] transition hover:border-rose-500 hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-[#322d3d] dark:bg-[#24212c] dark:text-[#F7B5C3] dark:hover:bg-rose-500/15"
                                  >
                                    <Trash2 className="h-3.5 w-3.5" />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* TAB 3: SCAN LOGS */}
            {activeTab === 'scans' && (
              <div className="rounded-2xl border border-[#E5C8D3] bg-white shadow-xs dark:border-[#322d3d] dark:bg-[#1c1a22]">
                <div className="border-b border-[#F0D5DC] px-5 py-4 dark:border-[#322d3d]">
                  <h3 className="text-sm font-bold text-[#221016] dark:text-[#f5f3f7]">
                    System &amp; Scraper Logs (Latest 50)
                  </h3>
                  <p className="text-xs text-[#6E4E58] dark:text-[#948ca3]">
                    Live Playwright Google Maps and search executions across all users.
                  </p>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full min-w-[740px] text-left text-xs">
                    <thead>
                      <tr className="border-b border-[#F0D5DC] bg-[#FCF7F8] text-[11px] font-bold uppercase tracking-wider text-[#6E4E58] dark:border-[#322d3d] dark:bg-[#141318] dark:text-[#948ca3]">
                        <th className="px-4 py-3">User</th>
                        <th className="px-3 py-3">Business Type</th>
                        <th className="px-3 py-3">City</th>
                        <th className="px-3 py-3">Results</th>
                        <th className="px-3 py-3">Emails</th>
                        <th className="px-3 py-3">Status</th>
                        <th className="px-4 py-3 text-right">Timestamp</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#F0D5DC]/60 dark:divide-[#322d3d]/70">
                      {scans.length === 0 ? (
                        <tr>
                          <td
                            colSpan={7}
                            className="px-4 py-8 text-center text-xs text-[#6E4E58] dark:text-[#948ca3]"
                          >
                            No scan logs recorded yet.
                          </td>
                        </tr>
                      ) : (
                        scans.map((s) => (
                          <tr
                            key={s.id}
                            className="transition hover:bg-[#FDF2F4]/60 dark:hover:bg-[#24212c]/60"
                          >
                            <td className="px-4 py-3 font-medium text-[#221016] dark:text-[#f5f3f7]">
                              {s.user_email}
                            </td>
                            <td className="px-3 py-3 text-[#5D3F4B] dark:text-[#c4bed0]">
                              {s.business_type}
                            </td>
                            <td className="px-3 py-3 text-[#5D3F4B] dark:text-[#c4bed0]">
                              {(s.cities || []).join(', ') || '—'}
                            </td>
                            <td className="px-3 py-3 tabular-nums font-semibold text-[#221016] dark:text-[#f5f3f7]">
                              {s.results_count}
                            </td>
                            <td className="px-3 py-3 tabular-nums text-[#5D3F4B] dark:text-[#c4bed0]">
                              {s.emails_found_count}
                            </td>
                            <td className="px-3 py-3">
                              <span className="inline-flex items-center rounded-full bg-[#ECFDF5] px-2.5 py-0.5 text-[11px] font-semibold capitalize text-[#047857] dark:bg-[#0E261E] dark:text-[#34D399]">
                                {s.status}
                              </span>
                            </td>
                            <td className="px-4 py-3 text-right text-[11px] text-[#6E4E58] dark:text-[#948ca3]">
                              {formatDateTime(s.created_at)}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </>
        )}

        {/* Edit Credits Modal */}
        {creditsModalUser && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
            <div className="w-full max-w-sm rounded-2xl border border-[#E5C8D3] bg-white p-5 shadow-xl dark:border-[#322d3d] dark:bg-[#1c1a22]">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-bold text-[#221016] dark:text-[#f5f3f7]">
                  Edit User Credits
                </h4>
                <button
                  type="button"
                  onClick={() => setCreditsModalUser(null)}
                  className="rounded-lg p-1 text-[#6E4E58] hover:bg-[#FDF2F4] dark:text-[#948ca3] dark:hover:bg-[#24212c]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <p className="mt-1 text-xs text-[#6E4E58] dark:text-[#c4bed0]">
                {creditsModalUser.name} ({creditsModalUser.email})
              </p>

              <form onSubmit={handleSaveCredits} className="mt-4 space-y-4">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#221016] dark:text-[#f5f3f7]">
                    Monthly Credit Limit
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={100000}
                    value={creditsLimitInput}
                    onChange={(e) => setCreditsLimitInput(e.target.value)}
                    className="h-9 w-full rounded-xl border border-[#E5C8D3] bg-[#FBF4F6] px-3 text-xs text-[#221016] outline-none focus:border-[#8B1E3F] dark:border-[#322d3d] dark:bg-[#18161d] dark:text-[#f5f3f7]"
                  />
                </div>

                <label className="flex items-center gap-2 text-xs text-[#5D3F4B] dark:text-[#c4bed0]">
                  <input
                    type="checkbox"
                    checked={resetUsedChecked}
                    onChange={(e) => setResetUsedChecked(e.target.checked)}
                    className="h-4 w-4 rounded accent-[#8B1E3F]"
                  />
                  <span>Reset used credits to 0</span>
                </label>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setCreditsModalUser(null)}
                    className="rounded-xl border border-[#E5C8D3] px-3.5 py-2 text-xs font-semibold text-[#5D3F4B] hover:bg-[#FDF2F4] dark:border-[#322d3d] dark:text-[#c4bed0] dark:hover:bg-[#24212c]"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={savingAction}
                    className="rounded-xl bg-[#8B1E3F] px-4 py-2 text-xs font-semibold text-white hover:bg-[#6E1631] disabled:opacity-50"
                  >
                    {savingAction ? 'Saving...' : 'Save Credits'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Delete User Confirmation Modal */}
        {deleteModalUser && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
            <div className="w-full max-w-sm rounded-2xl border border-[#E5C8D3] bg-white p-5 shadow-xl dark:border-[#322d3d] dark:bg-[#1c1a22]">
              <h4 className="text-sm font-bold text-[#221016] dark:text-[#f5f3f7]">
                Delete User Account?
              </h4>
              <p className="mt-2 text-xs leading-relaxed text-[#6E4E58] dark:text-[#c4bed0]">
                Are you sure you want to delete <strong>{deleteModalUser.email}</strong>? This
                permanently removes all of their leads, saved lists, search history, and exports.
              </p>
              <div className="mt-5 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setDeleteModalUser(null)}
                  className="rounded-xl border border-[#E5C8D3] px-3.5 py-2 text-xs font-semibold text-[#5D3F4B] hover:bg-[#FDF2F4] dark:border-[#322d3d] dark:text-[#c4bed0] dark:hover:bg-[#24212c]"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={savingAction}
                  onClick={handleConfirmDelete}
                  className="rounded-xl bg-rose-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-700 disabled:opacity-50"
                >
                  {savingAction ? 'Deleting...' : 'Delete User'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </MotionConfig>
  );
}
