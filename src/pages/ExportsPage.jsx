import { useMemo, useState } from 'react';
import { MotionConfig } from 'framer-motion';
import { Download, Filter, Flame, Globe, Plus } from 'lucide-react';
import { useLeads } from '../context/LeadContext';
import { SCORING_MODES } from '../utils/scoring';
import ExportsKpiRow from '../components/exports/ExportsKpiRow';
import ExportHistoryTable from '../components/exports/ExportHistoryTable';
import ExportBuilderModal, {
  downloadCustomCsvReport,
} from '../components/exports/ExportBuilderModal';

const DELETED_LOGS_KEY = 'leadfinder_deleted_export_ids';
const CUSTOM_LOGS_KEY = 'leadfinder_custom_export_logs';

function readJsonArray(key) {
  try {
    const parsed = JSON.parse(localStorage.getItem(key) || '[]');
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function ExportsPage() {
  const {
    leads,
    filteredDashboardLeads,
    exportLogs,
    scoringMode,
    exportCsv,
    showToast,
  } = useLeads();
  const [builderOpen, setBuilderOpen] = useState(false);
  const [deletedIds, setDeletedIds] = useState(() =>
    readJsonArray(DELETED_LOGS_KEY)
  );
  const [customLogs, setCustomLogs] = useState(() =>
    readJsonArray(CUSTOM_LOGS_KEY)
  );

  const hotLeads = useMemo(() => leads.filter((l) => l.score >= 85), [leads]);
  const noWebsiteLeads = useMemo(
    () => leads.filter((l) => l.website === null),
    [leads]
  );

  const visibleLogs = useMemo(() => {
    const hidden = new Set(deletedIds);
    const merged = [...customLogs, ...exportLogs];
    return merged.filter((log) => !hidden.has(log.id));
  }, [customLogs, exportLogs, deletedIds]);

  const totalRowsExported = useMemo(
    () => visibleLogs.reduce((sum, item) => sum + (item.rowCount || 0), 0),
    [visibleLogs]
  );

  const latestExportDate = visibleLogs[0]?.exportedAt || null;

  const handleDeleteLog = (logId) => {
    setDeletedIds((prev) => {
      const next = prev.includes(logId) ? prev : [...prev, logId];
      try {
        localStorage.setItem(DELETED_LOGS_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  };

  const handleCustomExport = ({ filters, columnKeys, matchedLeads }) => {
    const slugParts = [];
    if (filters.category && filters.category !== 'All') {
      slugParts.push(filters.category.toLowerCase().replace(/[^a-z0-9]+/g, '_'));
    } else {
      slugParts.push('all_leads');
    }
    if (filters.city && filters.city !== 'All') {
      slugParts.push(filters.city.toLowerCase().replace(/[^a-z0-9]+/g, '_'));
    }
    const dateStamp = new Date().toISOString().slice(0, 10);
    const filename = `${slugParts.join('_')}_${dateStamp}.csv`;

    downloadCustomCsvReport({
      leads: matchedLeads,
      columnKeys,
      filename,
    });

    const scopeParts = [];
    scopeParts.push(filters.category === 'All' ? 'All Leads' : filters.category);
    if (filters.city !== 'All') scopeParts.push(filters.city);
    if (filters.status !== 'All') scopeParts.push(filters.status);
    if (filters.websiteFilter === 'no_website') scopeParts.push('No Website');
    if (filters.websiteFilter === 'has_website') scopeParts.push('Has Website');
    if (filters.hasEmailOnly) scopeParts.push('Has Email');

    const modeLabel =
      scoringMode === SCORING_MODES.AGENCY_SEO
        ? 'Agency by SEO Mode'
        : 'Web Designer Mode';

    const newLog = {
      id: `custom-${Date.now()}`,
      filename,
      scope: scopeParts.join(' • '),
      mode: modeLabel,
      rowCount: matchedLeads.length,
      exportedAt: new Date().toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      }),
      customConfig: { filters, columnKeys },
    };

    setCustomLogs((prev) => {
      const next = [newLog, ...prev];
      try {
        localStorage.setItem(CUSTOM_LOGS_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });

    showToast(
      `Exported ${matchedLeads.length} lead${matchedLeads.length === 1 ? '' : 's'} to ${filename}.`,
      'success'
    );
  };

  const handleRedownload = (log) => {
    if (log?.customConfig) {
      const { filters, columnKeys } = log.customConfig;
      const reFiltered = leads.filter((lead) => {
        if (filters.category !== 'All' && lead.category !== filters.category)
          return false;
        if (filters.city !== 'All' && lead.city !== filters.city) return false;
        if (filters.status !== 'All' && lead.status !== filters.status)
          return false;
        if (filters.websiteFilter === 'no_website' && lead.website !== null)
          return false;
        if (filters.websiteFilter === 'has_website' && !lead.website)
          return false;
        if (filters.hasEmailOnly && !lead.email) return false;
        return true;
      });
      downloadCustomCsvReport({
        leads: reFiltered,
        columnKeys,
        filename: log.filename,
      });
      showToast(`Re-downloaded ${log.filename}.`, 'success');
      return;
    }

    exportCsv(log?.filterParams || {});
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="space-y-5">
        {/* Primary Action Bar */}
        <div className="flex items-center justify-end">
          <button
            type="button"
            onClick={() => setBuilderOpen(true)}
            className="inline-flex h-10 items-center gap-2 rounded-xl bg-gradient-to-b from-[#AD2B52] to-[#731633] px-4 text-xs font-semibold text-white shadow-[0_6px_16px_-4px_rgba(139,30,63,0.42),inset_0_1px_0_rgba(255,255,255,0.22)] transition hover:-translate-y-[1px] hover:brightness-110"
          >
            <Plus className="h-4 w-4" />
            <span>New Export</span>
          </button>
        </div>

        {/* Animated KPI Summary Row */}
        <ExportsKpiRow
          totalExports={visibleLogs.length}
          totalRowsExported={totalRowsExported}
          latestExportDate={latestExportDate}
        />

        {/* Quick 1-Click Presets */}
        <div className="rounded-2xl border border-[#F0D5DC]/80 bg-white p-5 shadow-[0_1px_2px_rgba(46,11,22,0.04),0_6px_20px_rgba(46,11,22,0.04)] dark:border-[#322d3d] dark:bg-[#1c1a22] dark:shadow-[0_4px_24px_rgba(0,0,0,0.35)]">
          <h3 className="text-sm font-bold text-[#221016] dark:text-[#f5f3f7]">
            Quick CSV Exports
          </h3>
          <p className="mt-0.5 text-xs text-[#6E4E58] dark:text-[#c4bed0]">
            Generate RFC-compliant CSV files with current dynamic lead scores.
          </p>

          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
            <button
              type="button"
              onClick={() => exportCsv()}
              className="group flex items-center justify-between rounded-xl border border-[#F0D5DC] bg-[#FBF4F6] p-4 text-left transition hover:border-[#8B1E3F] hover:bg-[#FDF2F4] dark:border-[#322d3d] dark:bg-[#141318]/70 dark:hover:border-[#F7B5C3]/50 dark:hover:bg-[#24212c]"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-[#8B1E3F] ring-1 ring-[#F0D5DC] dark:bg-[#24212c] dark:text-[#F7B5C3] dark:ring-[#322d3d]">
                  <Filter className="h-4 w-4" />
                </div>
                <div>
                  <div className="text-sm font-bold text-[#221016] dark:text-[#f5f3f7]">
                    Current Filter
                  </div>
                  <div className="text-xs tabular-nums text-[#6E4E58] dark:text-[#c4bed0]">
                    {filteredDashboardLeads.length} matching leads
                  </div>
                </div>
              </div>
              <Download className="h-4 w-4 text-[#8B1E3F] transition-transform group-hover:translate-y-0.5 dark:text-[#F7B5C3]" />
            </button>

            <button
              type="button"
              onClick={() => exportCsv({ minRating: 4.5 })}
              className="group flex items-center justify-between rounded-xl border border-[#F0D5DC] bg-[#FBF4F6] p-4 text-left transition hover:border-[#8B1E3F] hover:bg-[#FDF2F4] dark:border-[#322d3d] dark:bg-[#141318]/70 dark:hover:border-[#F7B5C3]/50 dark:hover:bg-[#24212c]"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-[#8B1E3F] ring-1 ring-[#F0D5DC] dark:bg-[#24212c] dark:text-[#F7B5C3] dark:ring-[#322d3d]">
                  <Flame className="h-4 w-4" />
                </div>
                <div>
                  <div className="text-sm font-bold text-[#221016] dark:text-[#f5f3f7]">
                    Hot Leads (85+)
                  </div>
                  <div className="text-xs tabular-nums text-[#6E4E58] dark:text-[#c4bed0]">
                    {hotLeads.length} high-score leads
                  </div>
                </div>
              </div>
              <Download className="h-4 w-4 text-[#8B1E3F] transition-transform group-hover:translate-y-0.5 dark:text-[#F7B5C3]" />
            </button>

            <button
              type="button"
              onClick={() => exportCsv({ websiteFilter: 'no_website' })}
              className="group flex items-center justify-between rounded-xl border border-[#F0D5DC] bg-[#FBF4F6] p-4 text-left transition hover:border-[#8B1E3F] hover:bg-[#FDF2F4] dark:border-[#322d3d] dark:bg-[#141318]/70 dark:hover:border-[#F7B5C3]/50 dark:hover:bg-[#24212c]"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-[#8B1E3F] ring-1 ring-[#F0D5DC] dark:bg-[#24212c] dark:text-[#F7B5C3] dark:ring-[#322d3d]">
                  <Globe className="h-4 w-4" />
                </div>
                <div>
                  <div className="text-sm font-bold text-[#221016] dark:text-[#f5f3f7]">
                    No-Website Leads
                  </div>
                  <div className="text-xs tabular-nums text-[#6E4E58] dark:text-[#c4bed0]">
                    {noWebsiteLeads.length} businesses
                  </div>
                </div>
              </div>
              <Download className="h-4 w-4 text-[#8B1E3F] transition-transform group-hover:translate-y-0.5 dark:text-[#F7B5C3]" />
            </button>
          </div>
        </div>

        {/* Export History Table */}
        <ExportHistoryTable
          logs={visibleLogs}
          scoringMode={scoringMode}
          onRedownload={handleRedownload}
          onDeleteLog={handleDeleteLog}
          onOpenBuilder={() => setBuilderOpen(true)}
        />

        {/* Custom CSV Report Builder Modal */}
        <ExportBuilderModal
          open={builderOpen}
          onClose={() => setBuilderOpen(false)}
          leads={leads}
          onCustomExport={handleCustomExport}
        />
      </div>
    </MotionConfig>
  );
}
