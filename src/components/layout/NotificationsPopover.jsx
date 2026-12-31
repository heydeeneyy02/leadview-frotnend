import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertTriangle,
  Bell,
  CheckCheck,
  FileSpreadsheet,
  Flame,
  MailCheck,
  Radar,
} from 'lucide-react';
import { useLeads } from '../../context/LeadContext';
import { SCORING_MODES } from '../../utils/scoring';

const READ_NOTIFS_KEY = 'leadfinder_read_notifications';

function readStoredIds() {
  try {
    const parsed = JSON.parse(localStorage.getItem(READ_NOTIFS_KEY) || '[]');
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function NotificationsPopover() {
  const {
    leads,
    history,
    exportLogs,
    scoringMode,
    creditsLeft,
    totalCredits,
  } = useLeads();
  const navigate = useNavigate();

  const [open, setOpen] = useState(false);
  const [readIds, setReadIds] = useState(() => readStoredIds());
  const containerRef = useRef(null);

  useEffect(() => {
    const handleOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    const handleEsc = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, []);

  const notifications = useMemo(() => {
    const list = [];

    // 1. HOT Leads Alert
    const hotCount = leads.filter((l) => l.score >= 85).length;
    if (hotCount > 0) {
      const modeLabel =
        scoringMode === SCORING_MODES.AGENCY_SEO
          ? 'Agency by SEO Mode'
          : 'Web Designer Mode';
      list.push({
        id: `hot-${scoringMode}-${hotCount}`,
        title: `${hotCount} HOT lead${hotCount === 1 ? '' : 's'} ready in ${modeLabel}`,
        subtitle: 'Score 85+ high-intent prospects',
        to: '/leads?filter=hot',
        icon: Flame,
        tone: 'rose',
        time: 'Live',
      });
    }

    // 2. Latest Scan Completed
    const latestRun = history?.[0];
    if (latestRun) {
      const catLabel =
        latestRun.businessType && latestRun.businessType !== 'All'
          ? latestRun.businessType
          : 'All Categories';
      const cityLabel =
        Array.isArray(latestRun.cities) && latestRun.cities.length > 0
          ? latestRun.cities.join(', ')
          : 'All Cities';
      const params = new URLSearchParams();
      if (latestRun.businessType && latestRun.businessType !== 'All') {
        params.set('category', latestRun.businessType);
      }
      if (Array.isArray(latestRun.cities) && latestRun.cities.length === 1) {
        params.set('city', latestRun.cities[0]);
      }
      const qs = params.toString();

      list.push({
        id: `scan-${latestRun.id}`,
        title: `${catLabel} in ${cityLabel} scan complete`,
        subtitle: `${latestRun.matched ?? 0} leads found • ${latestRun.newCount ?? 0} new`,
        to: qs ? `/leads?${qs}` : '/leads',
        icon: Radar,
        tone: 'emerald',
        time: latestRun.timestamp || 'Recent',
      });
    }

    // 3. Emails Ready for Outreach
    const emailReadyCount = leads.filter(
      (l) => l.status === 'New Lead' && Boolean(l.email)
    ).length;
    if (emailReadyCount > 0) {
      list.push({
        id: `emails-${emailReadyCount}`,
        title: `${emailReadyCount} lead${emailReadyCount === 1 ? '' : 's'} have verified emails`,
        subtitle: 'New Leads waiting for outreach',
        to: '/leads?hasEmail=true&status=New+Lead',
        icon: MailCheck,
        tone: 'emerald',
        time: 'Outreach',
      });
    }

    // 4. Latest CSV Export
    const latestExport = exportLogs?.[0];
    if (latestExport) {
      list.push({
        id: `export-${latestExport.id}`,
        title: `Exported ${latestExport.rowCount} lead${latestExport.rowCount === 1 ? '' : 's'} to CSV`,
        subtitle: latestExport.filename,
        to: '/exports',
        icon: FileSpreadsheet,
        tone: 'rose',
        time: latestExport.exportedAt || 'Recent',
      });
    }

    // 5. Low Monthly Credits Warning (>= 80% used)
    const safeTotal = Math.max(1, totalCredits || 500);
    const usedCredits = Math.max(0, safeTotal - creditsLeft);
    const usedPct = Math.round((usedCredits / safeTotal) * 100);
    if (usedPct >= 80) {
      list.push({
        id: `credits-low-${creditsLeft}`,
        title: `${usedCredits} / ${safeTotal} monthly credits used (${usedPct}%)`,
        subtitle: 'Review plan & usage in Settings',
        to: '/settings',
        icon: AlertTriangle,
        tone: 'amber',
        time: 'Warning',
      });
    }

    return list;
  }, [leads, history, exportLogs, scoringMode, creditsLeft, totalCredits]);

  const readSet = useMemo(() => new Set(readIds), [readIds]);
  const unreadCount = useMemo(
    () => notifications.filter((n) => !readSet.has(n.id)).length,
    [notifications, readSet]
  );

  const persistRead = (nextIds) => {
    setReadIds(nextIds);
    try {
      localStorage.setItem(READ_NOTIFS_KEY, JSON.stringify(nextIds));
    } catch {
      // Ignore storage errors
    }
  };

  const handleMarkAllRead = () => {
    const merged = Array.from(
      new Set([...readIds, ...notifications.map((n) => n.id)])
    );
    persistRead(merged);
  };

  const handleClickItem = (item) => {
    if (!readSet.has(item.id)) {
      persistRead([...readIds, item.id]);
    }
    setOpen(false);
    navigate(item.to);
  };

  const toneClasses = {
    rose: 'bg-[#FDF2F4] text-[#8B1E3F] dark:bg-[#3A1422] dark:text-[#F7B5C3]',
    emerald:
      'bg-[#ECFDF5] text-[#047857] dark:bg-[#0E261E] dark:text-[#34D399]',
    amber:
      'bg-[#FEF3C7] text-[#92400E] dark:bg-[#352410] dark:text-[#FCD34D]',
  };

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label={`Notifications${unreadCount > 0 ? ` (${unreadCount} unread)` : ''}`}
        aria-expanded={open}
        title="Notifications"
        className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-[#F0D5DC] bg-white text-[#6E4E58] transition hover:bg-[#FDF2F4] hover:text-[#8B1E3F] dark:border-[#322d3d] dark:bg-[#24212c] dark:text-[#c4bed0] dark:hover:bg-[#2d2938] dark:hover:text-[#F7B5C3]"
      >
        <Bell className="h-4 w-4" />
        {unreadCount > 0 && (
          <span className="absolute right-2 top-2 flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#8B1E3F] opacity-75 dark:bg-[#F7B5C3]" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-[#8B1E3F] ring-2 ring-white dark:bg-[#F7B5C3] dark:ring-[#24212c]" />
          </span>
        )}
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: -6 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: -6 }}
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
            role="dialog"
            aria-label="Notification Center"
            className="absolute right-0 z-50 mt-2 w-80 overflow-hidden rounded-2xl border border-[#E5C8D3] bg-white shadow-[0_14px_38px_rgba(46,11,22,0.16)] dark:border-[#322d3d] dark:bg-[#1c1a22] dark:shadow-[0_14px_38px_rgba(0,0,0,0.55)] sm:w-96"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-[#F0D5DC] px-4 py-3 dark:border-[#322d3d]">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-[#221016] dark:text-[#f5f3f7]">
                  Notifications
                </span>
                {unreadCount > 0 && (
                  <span className="rounded-full bg-[#FCE7EC] px-2 py-0.5 text-[10px] font-bold tabular-nums text-[#8B1E3F] dark:bg-[#3A1422] dark:text-[#F7B5C3]">
                    {unreadCount} new
                  </span>
                )}
              </div>

              {unreadCount > 0 && (
                <button
                  type="button"
                  onClick={handleMarkAllRead}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#8B1E3F] transition hover:underline dark:text-[#F7B5C3]"
                >
                  <CheckCheck className="h-3.5 w-3.5" />
                  <span>Mark all as read</span>
                </button>
              )}
            </div>

            {/* Body */}
            <div className="max-h-80 divide-y divide-[#F0D5DC]/60 overflow-y-auto dark:divide-[#322d3d]/70">
              {notifications.length === 0 ? (
                <div className="px-4 py-10 text-center text-xs text-[#6E4E58] dark:text-[#c4bed0]">
                  You&apos;re all caught up!
                </div>
              ) : (
                notifications.map((item) => {
                  const Icon = item.icon;
                  const isUnread = !readSet.has(item.id);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleClickItem(item)}
                      className={[
                        'flex w-full items-start gap-3 px-4 py-3 text-left transition hover:bg-[#FDF2F4]/80 dark:hover:bg-[#24212c]/80',
                        isUnread ? 'bg-[#FDF2F4]/40 dark:bg-[#24212c]/40' : '',
                      ].join(' ')}
                    >
                      <div
                        className={[
                          'mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl',
                          toneClasses[item.tone] || toneClasses.rose,
                        ].join(' ')}
                      >
                        <Icon className="h-4 w-4" />
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <span className="text-xs font-semibold text-[#221016] dark:text-[#f5f3f7]">
                            {item.title}
                          </span>
                          {isUnread && (
                            <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-[#8B1E3F] dark:bg-[#F7B5C3]" />
                          )}
                        </div>
                        <p className="mt-0.5 truncate text-[11px] text-[#6E4E58] dark:text-[#c4bed0]">
                          {item.subtitle}
                        </p>
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
