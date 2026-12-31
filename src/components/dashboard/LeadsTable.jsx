import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  ArrowUpDown,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Download,
  ExternalLink,
  Mail,
  RotateCcw,
  Search,
  Star,
} from 'lucide-react';
import { LEAD_STATUSES } from '../../data/mockLeads';
import { useLeads } from '../../context/LeadContext';
import { getCategoryIcon } from '../../utils/categoryIcons';
import { SCORING_MODES } from '../../utils/scoring';
import { exportLeadsToCsv } from '../../utils/exportCsv';
import CustomSelect from '../common/CustomSelect';
import ScoreRing from './ScoreRing';
import ColumnToggleMenu from './ColumnToggleMenu';
import BulkActionsBar from '../leads/BulkActionsBar';

const STATUS_STYLES = {
  'New Lead':
    'bg-[#FCE7EC] text-[#8B1E3F] border-[#F7B5C3] dark:bg-[#3A1422] dark:text-[#F7B5C3] dark:border-[#6E263D]',
  Contacted:
    'bg-[#EDE9FE] text-[#5B21B6] border-[#DDD6FE] dark:bg-[#251A3E] dark:text-[#C4B5FD] dark:border-[#433070]',
  'Follow Up':
    'bg-[#FEF3C7] text-[#92400E] border-[#FDE68A] dark:bg-[#352410] dark:text-[#FCD34D] dark:border-[#63431B]',
};

const STATUS_OPTIONS = LEAD_STATUSES.map((st) => ({
  value: st,
  label: st,
  dotColor:
    st === 'New Lead' ? '#8B1E3F' : st === 'Contacted' ? '#5B21B6' : '#92400E',
}));

function getInitials(name) {
  if (!name) return '';
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export default function LeadsTable({
  leadsOverride = null,
  filterSummary = null,
  onSelectLead = null,
  onResetFilters = null,
}) {
  const {
    filteredDashboardLeads,
    appliedFilters,
    emailFilter,
    setEmailFilter,
    tableSearchQuery,
    setTableSearchQuery,
    scoringMode,
    resetFilters,
    updateLeadStatus,
    savedLists,
    addLeadToList,
    createSavedList,
    showToast,
    isLoading,
  } = useLeads();
  const navigate = useNavigate();

  const rows = leadsOverride ?? filteredDashboardLeads;

  // Owner & Email default to false so primary columns fit cleanly at 1366px-1440px;
  // when Email column is off, email appears as a compact muted sub-line under Phone.
  const [visibleColumns, setVisibleColumns] = useState({
    owner: false,
    phone: true,
    email: false,
    area: true,
    is24x7: true,
    website: true,
  });

  const ITEMS_PER_PAGE = 50;
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedIds, setSelectedIds] = useState(() => new Set());
  const [isBulkBusy, setIsBulkBusy] = useState(false);
  const [sortConfig, setSortConfig] = useState({ key: 'score', dir: 'desc' });
  const [copiedKey, setCopiedKey] = useState(null);

  const filterKey = useMemo(
    () => JSON.stringify({ appliedFilters, emailFilter, tableSearchQuery, filterSummary }),
    [appliedFilters, emailFilter, tableSearchQuery, filterSummary]
  );
  const [prevFilterKey, setPrevFilterKey] = useState(filterKey);
  if (prevFilterKey !== filterKey) {
    setPrevFilterKey(filterKey);
    setCurrentPage(1);
    setSelectedIds(new Set());
  }

  const handleSort = (key) => {
    setSortConfig((prev) => {
      if (prev.key === key) {
        return { key, dir: prev.dir === 'desc' ? 'asc' : 'desc' };
      }
      return { key, dir: key === 'area' ? 'asc' : 'desc' };
    });
    setCurrentPage(1);
  };

  const sortedRows = useMemo(() => {
    const copy = [...rows];
    const { key, dir } = sortConfig;
    const mult = dir === 'asc' ? 1 : -1;
    copy.sort((a, b) => {
      if (key === 'area') {
        return (a.area || '').localeCompare(b.area || '') * mult;
      }
      if (key === 'reviews') {
        return ((a.reviews ?? 0) - (b.reviews ?? 0)) * mult;
      }
      return ((a.score ?? 0) - (b.score ?? 0)) * mult;
    });
    return copy;
  }, [rows, sortConfig]);

  const handleCopy = async (e, key, value, label) => {
    e.stopPropagation();
    if (!value) return;
    try {
      await navigator.clipboard?.writeText(value);
      setCopiedKey(key);
      showToast(`${label} copied!`, 'success');
      setTimeout(() => {
        setCopiedKey((prev) => (prev === key ? null : prev));
      }, 1600);
    } catch {
      showToast(`Failed to copy ${label.toLowerCase()}.`, 'error');
    }
  };

  const handleEmptyReset = () => {
    if (onResetFilters) {
      onResetFilters();
    } else {
      resetFilters();
    }
    setTableSearchQuery('');
    setEmailFilter('all');
    setCurrentPage(1);
  };

  const renderSortIcon = (key) => {
    if (sortConfig.key !== key) {
      return <ArrowUpDown className="h-3 w-3 opacity-45" />;
    }
    return sortConfig.dir === 'asc' ? (
      <ArrowUp className="h-3 w-3 text-[#8B1E3F] dark:text-[#F7B5C3]" />
    ) : (
      <ArrowDown className="h-3 w-3 text-[#8B1E3F] dark:text-[#F7B5C3]" />
    );
  };

  const totalPages = Math.max(1, Math.ceil(sortedRows.length / ITEMS_PER_PAGE));
  const safePage = Math.min(currentPage, totalPages);

  const paginatedRows = useMemo(() => {
    const start = (safePage - 1) * ITEMS_PER_PAGE;
    return sortedRows.slice(start, start + ITEMS_PER_PAGE);
  }, [sortedRows, safePage]);

  const allPageSelected =
    paginatedRows.length > 0 && paginatedRows.every((l) => selectedIds.has(l.id));

  const toggleSelectAllOnPage = () => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (allPageSelected) {
        paginatedRows.forEach((l) => next.delete(l.id));
      } else {
        paginatedRows.forEach((l) => next.add(l.id));
      }
      return next;
    });
  };

  const toggleSelectOne = (id) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const selectedLeads = useMemo(
    () => rows.filter((l) => selectedIds.has(l.id)),
    [rows, selectedIds]
  );

  const handleBulkStatus = async (nextStatus) => {
    if (selectedLeads.length === 0 || isBulkBusy) return;
    setIsBulkBusy(true);
    try {
      await Promise.all(selectedLeads.map((l) => updateLeadStatus(l.id, nextStatus)));
      showToast(
        `Updated ${selectedLeads.length} lead${selectedLeads.length === 1 ? '' : 's'} to ${nextStatus}.`,
        'success'
      );
      setSelectedIds(new Set());
    } finally {
      setIsBulkBusy(false);
    }
  };

  const handleBulkAddToList = async (list) => {
    if (selectedLeads.length === 0 || isBulkBusy) return;
    setIsBulkBusy(true);
    try {
      await Promise.all(selectedLeads.map((l) => addLeadToList(list.id, l.id)));
      showToast(
        `Added ${selectedLeads.length} lead${selectedLeads.length === 1 ? '' : 's'} to "${list.name}".`,
        'success'
      );
      setSelectedIds(new Set());
    } finally {
      setIsBulkBusy(false);
    }
  };

  const handleCreateListAndAdd = async (name) => {
    if (selectedLeads.length === 0 || isBulkBusy) return;
    setIsBulkBusy(true);
    try {
      const created = await createSavedList(name);
      if (created?.id) {
        await Promise.all(selectedLeads.map((l) => addLeadToList(created.id, l.id)));
        showToast(
          `Created "${created.name}" and added ${selectedLeads.length} lead${selectedLeads.length === 1 ? '' : 's'}.`,
          'success'
        );
        setSelectedIds(new Set());
      }
    } finally {
      setIsBulkBusy(false);
    }
  };

  const buildExportFilename = (count, isSelection = false) => {
    const rawLabel = (computedSummary || 'All Leads')
      .replace(/All Categories/i, 'all_leads')
      .replace(/all categories & cities/i, 'all_leads');
    const slug = rawLabel
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/^_+|_+$/g, '') || 'all_leads';
    const dateStamp = new Date().toISOString().slice(0, 10);
    return isSelection
      ? `${slug}_selected_${count}_${dateStamp}.csv`
      : `${slug}_${count}_${dateStamp}.csv`;
  };

  const logExportToHistory = (filename, rowCount, scopeLabel) => {
    try {
      const existing = JSON.parse(
        localStorage.getItem('leadfinder_custom_export_logs') || '[]'
      );
      const modeLabel =
        scoringMode === SCORING_MODES.AGENCY_SEO
          ? 'Agency by SEO Mode'
          : 'Web Designer Mode';
      const entry = {
        id: `leads-exp-${Date.now()}`,
        filename,
        scope: scopeLabel || 'All Leads',
        mode: modeLabel,
        rowCount,
        exportedAt: new Date().toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit',
        }),
      };
      const next = [entry, ...(Array.isArray(existing) ? existing : [])];
      localStorage.setItem('leadfinder_custom_export_logs', JSON.stringify(next));
    } catch {
      // Ignore storage errors
    }
  };

  const handleToolbarExport = () => {
    const isSelection = selectedLeads.length > 0;
    const leadsToExport = isSelection ? selectedLeads : sortedRows;
    if (leadsToExport.length === 0) return;

    const filename = buildExportFilename(leadsToExport.length, isSelection);
    exportLeadsToCsv(leadsToExport, undefined, filename);
    logExportToHistory(
      filename,
      leadsToExport.length,
      isSelection ? `${computedSummary} (Selected)` : computedSummary
    );

    const catHint =
      appliedFilters.businessType !== 'All'
        ? `${appliedFilters.businessType} `
        : '';
    showToast(
      `Exported ${leadsToExport.length} ${catHint}lead${leadsToExport.length === 1 ? '' : 's'} to CSV.`,
      'success'
    );
  };

  const handleExportSelected = () => {
    if (selectedLeads.length === 0) return;
    const filename = buildExportFilename(selectedLeads.length, true);
    exportLeadsToCsv(selectedLeads, undefined, filename);
    logExportToHistory(
      filename,
      selectedLeads.length,
      `${computedSummary} (Selected)`
    );
    showToast(
      `Exported ${selectedLeads.length} selected lead${selectedLeads.length === 1 ? '' : 's'} to CSV.`,
      'success'
    );
  };

  const toggleColumn = (key) => {
    setVisibleColumns((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const computedSummary = useMemo(() => {
    if (filterSummary) return filterSummary;
    const parts = [];
    if (appliedFilters.businessType !== 'All') parts.push(appliedFilters.businessType);
    if (appliedFilters.cities.length > 0) parts.push(appliedFilters.cities.join(', '));
    if (appliedFilters.minRating > 0) parts.push(`${appliedFilters.minRating}+★`);
    if (appliedFilters.websiteFilter === 'no_website') parts.push('No Website');
    if (appliedFilters.websiteFilter === 'has_website') parts.push('Has Website');
    return parts.length > 0 ? parts.join(' • ') : 'All categories & cities';
  }, [filterSummary, appliedFilters]);

  const startIndex = rows.length === 0 ? 0 : (safePage - 1) * ITEMS_PER_PAGE + 1;
  const endIndex = Math.min(safePage * ITEMS_PER_PAGE, rows.length);

  return (
    <>
      <section
      aria-label="Leads Results Table"
      className="rounded-2xl border border-[#E5C8D3] bg-white shadow-[0_1px_2px_rgba(57,13,28,0.05),0_8px_24px_rgba(57,13,28,0.05)] transition-colors dark:border-[#322d3d] dark:bg-[#1c1a22] dark:shadow-[0_4px_24px_rgba(0,0,0,0.35)]"
    >
      {/* Table Header & Controls */}
      <div className="flex flex-col gap-3 border-b border-[#E5C8D3] px-5 py-4 dark:border-[#322d3d] sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <div className="flex items-center gap-2.5">
            <h2 className="text-base font-bold text-[#221016] dark:text-[#f5f3f7]">Leads</h2>
            <span className="rounded-full bg-[#FDF2F4] px-2.5 py-0.5 text-xs font-bold tabular-nums text-[#8B1E3F] ring-1 ring-[#F7B5C3] dark:bg-[#24212c] dark:text-[#F7B5C3] dark:ring-[#322d3d]">
              {rows.length}
            </span>
          </div>
          <p className="mt-0.5 truncate text-xs text-[#6E4E58] dark:text-[#c4bed0]">
            {computedSummary}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Live text filter */}
          <div className="relative flex-1 sm:w-44 sm:flex-none">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#6E4E58] dark:text-[#c4bed0]" />
            <input
              type="search"
              value={tableSearchQuery}
              onChange={(e) => setTableSearchQuery(e.target.value)}
              placeholder="Filter results..."
              className="h-9 w-full rounded-xl border border-[#F0D5DC] bg-[#FBF4F6] pl-8 pr-3 text-xs text-[#221016] placeholder-[#6E4E58]/70 outline-none transition focus:border-[#8B1E3F] focus:bg-white focus:ring-2 focus:ring-[#8B1E3F]/15 dark:border-[#322d3d] dark:bg-[#24212c] dark:text-[#f5f3f7] dark:placeholder-[#c4bed0]/70 dark:focus:border-[#F7B5C3] dark:focus:bg-[#1c1a22]"
            />
          </div>

          {/* Has Email Filter Pill */}
          <button
            type="button"
            onClick={() => setEmailFilter((prev) => (prev === 'has_email' ? 'all' : 'has_email'))}
            aria-pressed={emailFilter === 'has_email'}
            className={[
              'inline-flex h-9 items-center gap-1.5 rounded-xl border px-3 text-xs font-semibold transition-all duration-150',
              emailFilter === 'has_email'
                ? 'border-[#10B981]/40 bg-[#ECFDF5] text-[#047857] shadow-xs dark:border-[#10B981]/40 dark:bg-[#0E261E] dark:text-[#34D399]'
                : 'border-[#E4C6CF] bg-white text-[#6E4E58] hover:border-[#D9A7B5] hover:bg-[#FDF2F4] hover:text-[#8B1E3F] dark:border-[#4A2030] dark:bg-[#240E16] dark:text-[#D8B4C0] dark:hover:border-[#6E2E46] dark:hover:text-[#F7B5C3]',
            ].join(' ')}
          >
            <Mail className="h-3.5 w-3.5" />
            <span>Has Email</span>
          </button>

          <ColumnToggleMenu
            visibleColumns={visibleColumns}
            onToggleColumn={toggleColumn}
          />

          <button
            type="button"
            disabled={sortedRows.length === 0}
            onClick={handleToolbarExport}
            title={
              selectedLeads.length > 0
                ? `Export ${selectedLeads.length} selected leads to CSV`
                : `Export ${sortedRows.length} filtered leads to CSV`
            }
            className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-gradient-to-b from-[#AD2B52] to-[#731633] px-4 text-xs font-semibold tracking-[0.01em] text-white shadow-[0_6px_16px_-4px_rgba(139,30,63,0.42),inset_0_1px_0_rgba(255,255,255,0.22)] transition-all duration-150 hover:-translate-y-[1px] hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8B1E3F]/40 active:translate-y-0 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0"
          >
            <Download className="h-3.5 w-3.5" />
            <span>
              {selectedLeads.length > 0
                ? `Download CSV (${selectedLeads.length})`
                : 'Download CSV'}
            </span>
          </button>
        </div>
      </div>

      {/* Table Wrapper */}
      <div className="table-wrapper" tabIndex={0} role="region" aria-label="Leads data table">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="border-b border-[#E5C8D3] bg-[#F7ECEF] text-[10px] font-bold uppercase tracking-wider text-[#5D3F4B] dark:border-[#322d3d] dark:bg-[#24212c] dark:text-[#c4bed0]">
              <th className="w-9 px-3 py-2.5">
                <button
                  type="button"
                  onClick={toggleSelectAllOnPage}
                  aria-label="Select all leads on current page"
                  className={[
                    'flex h-4 w-4 items-center justify-center rounded border transition',
                    allPageSelected
                      ? 'border-[#8B1E3F] bg-[#8B1E3F] text-white'
                      : 'border-[#C995A7] bg-white dark:border-[#4A2030] dark:bg-[#1c1a22]',
                  ].join(' ')}
                >
                  {allPageSelected && <Check className="h-3 w-3" />}
                </button>
              </th>
              <th className="px-2.5 py-2.5">
                <button
                  type="button"
                  onClick={() => handleSort('score')}
                  className="inline-flex items-center gap-1 uppercase tracking-wider hover:text-[#8B1E3F] dark:hover:text-[#F7B5C3]"
                >
                  <span>Score</span>
                  {renderSortIcon('score')}
                </button>
              </th>
              <th className="px-2.5 py-2.5">Company</th>
              {visibleColumns.owner && <th className="px-2.5 py-2.5">Owner</th>}
              {visibleColumns.phone && <th className="px-2.5 py-2.5">Phone</th>}
              {visibleColumns.email && <th className="px-2.5 py-2.5">Email</th>}
              {visibleColumns.area && (
                <th className="px-2.5 py-2.5">
                  <button
                    type="button"
                    onClick={() => handleSort('area')}
                    className="inline-flex items-center gap-1 uppercase tracking-wider hover:text-[#8B1E3F] dark:hover:text-[#F7B5C3]"
                  >
                    <span>Area</span>
                    {renderSortIcon('area')}
                  </button>
                </th>
              )}
              <th className="px-2.5 py-2.5">
                <button
                  type="button"
                  onClick={() => handleSort('reviews')}
                  className="inline-flex items-center gap-1 uppercase tracking-wider hover:text-[#8B1E3F] dark:hover:text-[#F7B5C3]"
                >
                  <span>Reviews</span>
                  {renderSortIcon('reviews')}
                </button>
              </th>
              {visibleColumns.is24x7 && <th className="px-2.5 py-2.5">24/7</th>}
              {visibleColumns.website && <th className="px-2.5 py-2.5">Website</th>}
              <th className="px-2.5 py-2.5">Status</th>
              <th className="px-2 py-2.5 text-right">
                <span className="sr-only">Details</span>
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-[#F0D5DC]/70 text-sm dark:divide-[#322d3d]/80">
            {isLoading && paginatedRows.length === 0 ? (
              <tr>
                <td colSpan={12} className="px-6 py-12 text-center">
                  <p className="text-sm font-semibold text-[#221016] dark:text-[#f5f3f7]">
                    Loading leads from database...
                  </p>
                  <p className="mt-1 text-xs text-[#6E4E58] dark:text-[#c4bed0]">
                    Syncing saved leads and scores.
                  </p>
                </td>
              </tr>
            ) : paginatedRows.length === 0 ? (
              <tr>
                <td colSpan={12} className="px-6 py-12 text-center">
                  <p className="text-sm font-semibold text-[#221016] dark:text-[#f5f3f7]">
                    No matching leads found
                  </p>
                  <p className="mt-1 text-xs text-[#6E4E58] dark:text-[#c4bed0]">
                    Try clearing your active filters or run a fresh discovery search.
                  </p>
                  <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
                    <button
                      type="button"
                      onClick={handleEmptyReset}
                      className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-[#DFBCC8] bg-white px-4 text-xs font-semibold text-[#5D3F4B] transition hover:border-[#8B1E3F] hover:bg-[#FDF2F4] hover:text-[#8B1E3F] dark:border-[#322d3d] dark:bg-[#24212c] dark:text-[#c4bed0] dark:hover:text-[#F7B5C3]"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      <span>Reset Filters</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => navigate('/search')}
                      className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-gradient-to-b from-[#AD2B52] to-[#731633] px-4 text-xs font-semibold text-white shadow-sm transition hover:brightness-110"
                    >
                      <span>Go to Search</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </td>
              </tr>
            ) : (
              paginatedRows.map((lead) => {
                const CategoryIcon = getCategoryIcon(lead.category);
                const isSelected = selectedIds.has(lead.id);
                return (
                  <tr
                    key={lead.id}
                    onClick={() => onSelectLead?.(lead)}
                    className={[
                      'group cursor-pointer transition-colors',
                      isSelected
                        ? 'bg-rose-50/60 dark:bg-[#3A1422]/60'
                        : 'hover:bg-[#FDF2F4]/70 dark:hover:bg-[#24212c]/80',
                    ].join(' ')}
                  >
                    {/* CHECKBOX */}
                    <td
                      className="px-3 py-2.5"
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleSelectOne(lead.id);
                      }}
                    >
                      <button
                        type="button"
                        aria-label={`Select ${lead.company}`}
                        className={[
                          'flex h-4 w-4 items-center justify-center rounded border transition',
                          isSelected
                            ? 'border-[#8B1E3F] bg-[#8B1E3F] text-white'
                            : 'border-[#C995A7] bg-white dark:border-[#4A2030] dark:bg-[#1c1a22]',
                        ].join(' ')}
                      >
                        {isSelected && <Check className="h-3 w-3" />}
                      </button>
                    </td>

                    {/* SCORE */}
                    <td className="whitespace-nowrap px-2.5 py-2.5">
                      <ScoreRing score={lead.score} />
                    </td>

                    {/* COMPANY */}
                    <td className="px-2.5 py-2.5">
                      <div className="flex items-center gap-2">
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#FDF2F4] text-[#8B1E3F] ring-1 ring-[#F7B5C3]/70 dark:bg-[#24212c] dark:text-[#F7B5C3] dark:ring-[#322d3d]">
                          <CategoryIcon className="h-4 w-4" />
                        </div>
                        <div className="min-w-0">
                          <div className="max-w-[145px] truncate text-[13px] font-semibold text-[#221016] dark:text-[#f5f3f7]">
                            {lead.company}
                          </div>
                          <div className="truncate text-[11px] text-[#6E4E58] dark:text-[#c4bed0]">
                            {lead.category} • {lead.city}
                          </div>
                        </div>
                      </div>
                    </td>

                    {/* OWNER */}
                    {visibleColumns.owner && (
                      <td className="whitespace-nowrap px-2.5 py-2.5">
                        {lead.owner ? (
                          <div className="flex items-center gap-2">
                            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#FDF2F4] text-[10px] font-bold text-[#8B1E3F] ring-1 ring-[#F7B5C3] dark:bg-[#24212c] dark:text-[#F7B5C3] dark:ring-[#322d3d]">
                              {getInitials(lead.owner)}
                            </span>
                            <span className="max-w-[105px] truncate text-xs font-medium text-[#221016] dark:text-[#f5f3f7]">
                              {lead.owner}
                            </span>
                          </div>
                        ) : (
                          <span className="text-xs italic text-[#6E4E58]/70 dark:text-[#c4bed0]/70">
                            Not listed
                          </span>
                        )}
                      </td>
                    )}

                    {/* PHONE (+ subtle email sub-line when Email column is off) */}
                    {visibleColumns.phone && (
                      <td className="whitespace-nowrap px-2.5 py-2.5">
                        <div className="flex items-center gap-1.5">
                          <span className="font-mono text-[11px] tabular-nums text-[#221016] dark:text-[#f5f3f7]">
                            {lead.phone || 'Not listed'}
                          </span>
                          {lead.phone && (
                            <button
                              type="button"
                              onClick={(e) =>
                                handleCopy(e, `phone-${lead.id}`, lead.phone, 'Phone')
                              }
                              aria-label={`Copy phone ${lead.phone}`}
                              className={[
                                'rounded p-0.5 transition',
                                copiedKey === `phone-${lead.id}`
                                  ? 'text-[#047857] opacity-100 dark:text-[#34D399]'
                                  : 'text-[#6E4E58] opacity-0 hover:bg-[#FDF2F4] hover:text-[#8B1E3F] group-hover:opacity-100 focus:opacity-100 dark:text-[#c4bed0] dark:hover:bg-white/10 dark:hover:text-[#F7B5C3]',
                              ].join(' ')}
                            >
                              {copiedKey === `phone-${lead.id}` ? (
                                <Check className="h-3 w-3" />
                              ) : (
                                <Copy className="h-3 w-3" />
                              )}
                            </button>
                          )}
                        </div>
                        {!visibleColumns.email && (
                          <div className="mt-0.5 flex items-center gap-1 text-[10px] text-[#6E4E58] dark:text-[#c4bed0]">
                            <Mail className="h-2.5 w-2.5 shrink-0 opacity-75" />
                            {lead.email ? (
                              <>
                                <span className="max-w-[125px] truncate">{lead.email}</span>
                                <button
                                  type="button"
                                  onClick={(e) =>
                                    handleCopy(e, `email-${lead.id}`, lead.email, 'Email')
                                  }
                                  aria-label={`Copy email ${lead.email}`}
                                  className={[
                                    'rounded p-0.5 transition',
                                    copiedKey === `email-${lead.id}`
                                      ? 'text-[#047857] opacity-100 dark:text-[#34D399]'
                                      : 'text-[#6E4E58] opacity-0 hover:bg-[#FDF2F4] hover:text-[#8B1E3F] group-hover:opacity-100 focus:opacity-100 dark:text-[#c4bed0] dark:hover:bg-white/10 dark:hover:text-[#F7B5C3]',
                                  ].join(' ')}
                                >
                                  {copiedKey === `email-${lead.id}` ? (
                                    <Check className="h-2.5 w-2.5" />
                                  ) : (
                                    <Copy className="h-2.5 w-2.5" />
                                  )}
                                </button>
                              </>
                            ) : (
                              <span className="italic opacity-75">Not listed</span>
                            )}
                          </div>
                        )}
                      </td>
                    )}

                    {/* EMAIL (dedicated column when toggled on) */}
                    {visibleColumns.email && (
                      <td className="whitespace-nowrap px-2.5 py-2.5 text-xs">
                        {lead.email ? (
                          <div className="flex items-center gap-1.5">
                            <span className="block max-w-[150px] truncate font-medium text-[#221016] dark:text-[#f5f3f7]">
                              {lead.email}
                            </span>
                            <button
                              type="button"
                              onClick={(e) =>
                                handleCopy(e, `email-col-${lead.id}`, lead.email, 'Email')
                              }
                              aria-label={`Copy email ${lead.email}`}
                              className={[
                                'rounded p-0.5 transition',
                                copiedKey === `email-col-${lead.id}`
                                  ? 'text-[#047857] opacity-100 dark:text-[#34D399]'
                                  : 'text-[#6E4E58] opacity-0 hover:bg-[#FDF2F4] hover:text-[#8B1E3F] group-hover:opacity-100 focus:opacity-100 dark:text-[#c4bed0] dark:hover:bg-white/10 dark:hover:text-[#F7B5C3]',
                              ].join(' ')}
                            >
                              {copiedKey === `email-col-${lead.id}` ? (
                                <Check className="h-3 w-3" />
                              ) : (
                                <Copy className="h-3 w-3" />
                              )}
                            </button>
                          </div>
                        ) : (
                          <span className="italic text-[#6E4E58]/70 dark:text-[#c4bed0]/70">
                            Not listed
                          </span>
                        )}
                      </td>
                    )}

                    {/* AREA */}
                    {visibleColumns.area && (
                      <td className="whitespace-nowrap px-2.5 py-2.5 text-xs text-[#6E4E58] dark:text-[#c4bed0]">
                        {lead.area}
                      </td>
                    )}

                    {/* REVIEWS */}
                    <td className="whitespace-nowrap px-2.5 py-2.5">
                      <div className="flex items-center gap-1.5 text-xs">
                        <span className="font-semibold tabular-nums text-[#221016] dark:text-[#f5f3f7]">
                          {lead.reviews}
                        </span>
                        <span className="inline-flex items-center gap-1 rounded-md bg-[#FDF6EC] px-1.5 py-0.5 text-[11px] font-semibold tabular-nums text-[#221016] ring-1 ring-[#C89B6D]/30 dark:bg-[#2B1F16] dark:text-[#f5f3f7] dark:ring-[#C89B6D]/25">
                          <Star className="h-3 w-3 fill-[#C89B6D] text-[#C89B6D]" />
                          {lead.rating.toFixed(1)}
                        </span>
                      </div>
                    </td>

                    {/* 24/7 */}
                    {visibleColumns.is24x7 && (
                      <td className="whitespace-nowrap px-2.5 py-2.5">
                        <span
                          className={[
                            'inline-flex rounded-full px-2 py-0.5 text-[11px] font-semibold',
                            lead.is24x7
                              ? 'bg-[#DCFCE7] text-[#166534] dark:bg-[#133322] dark:text-[#6EE7B7]'
                              : 'bg-[#F3F4F6] text-[#4B5563] dark:bg-[#24212c] dark:text-[#c4bed0]',
                          ].join(' ')}
                        >
                          {lead.is24x7 ? 'Yes' : 'No'}
                        </span>
                      </td>
                    )}

                    {/* WEBSITE */}
                    {visibleColumns.website && (
                      <td className="whitespace-nowrap px-2.5 py-2.5">
                        {lead.website ? (
                          <a
                            href={lead.website}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            className="inline-flex items-center gap-1 text-xs font-semibold text-[#8B1E3F] hover:text-[#6E1631] hover:underline dark:text-[#F7B5C3] dark:hover:text-white"
                          >
                            <span className="max-w-[100px] truncate">
                              {lead.website.replace(/^https?:\/\//, '')}
                            </span>
                            <ExternalLink className="h-3 w-3 shrink-0" />
                          </a>
                        ) : (
                          <span className="inline-flex rounded-full border border-[#F0D5DC] bg-[#FBF4F6] px-2 py-0.5 text-[11px] font-medium text-[#6E4E58] dark:border-[#322d3d] dark:bg-[#24212c] dark:text-[#c4bed0]">
                            No Website
                          </span>
                        )}
                      </td>
                    )}

                    {/* STATUS (CustomSelect) */}
                    <td className="whitespace-nowrap px-2.5 py-2.5" onClick={(e) => e.stopPropagation()}>
                      <CustomSelect
                        compact
                        menuAlign="right"
                        ariaLabel={`Status for ${lead.company}`}
                        value={lead.status}
                        onChange={(val) => updateLeadStatus(lead.id, val)}
                        options={STATUS_OPTIONS}
                        buttonClassName={`min-w-[106px] ${STATUS_STYLES[lead.status] || STATUS_STYLES['New Lead']}`}
                      />
                    </td>

                    {/* CHEVRON */}
                    <td className="whitespace-nowrap px-2 py-2.5 text-right">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectLead?.(lead);
                        }}
                        aria-label={`View details for ${lead.company}`}
                        className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-[#6E4E58] transition hover:bg-[#FDF2F4] hover:text-[#8B1E3F] dark:text-[#c4bed0] dark:hover:bg-[#24212c] dark:hover:text-[#F7B5C3]"
                      >
                        <ChevronRight className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Footer */}
      <div className="flex flex-col items-center justify-between gap-3 border-t border-[#F0D5DC] px-5 py-3.5 text-xs text-[#6E4E58] dark:border-[#322d3d] dark:text-[#c4bed0] sm:flex-row">
        <div>
          Showing{' '}
          <span className="font-semibold tabular-nums text-[#221016] dark:text-[#f5f3f7]">
            {startIndex}
          </span>{' '}
          to{' '}
          <span className="font-semibold tabular-nums text-[#221016] dark:text-[#f5f3f7]">
            {endIndex}
          </span>{' '}
          of{' '}
          <span className="font-semibold tabular-nums text-[#221016] dark:text-[#f5f3f7]">
            {rows.length}
          </span>{' '}
          leads
        </div>

        {rows.length > ITEMS_PER_PAGE && (
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              className="inline-flex h-8 items-center gap-1 rounded-lg border border-[#F0D5DC] bg-white px-2.5 font-semibold text-[#221016] transition hover:bg-[#FDF2F4] disabled:cursor-not-allowed disabled:opacity-40 dark:border-[#322d3d] dark:bg-[#24212c] dark:text-[#f5f3f7] dark:hover:bg-[#2d2938]"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              <span>Prev</span>
            </button>

            {Array.from({ length: totalPages }, (_, idx) => idx + 1).map((page) => (
              <button
                key={page}
                type="button"
                onClick={() => setCurrentPage(page)}
                className={[
                  'h-8 w-8 rounded-lg text-xs font-semibold tabular-nums transition',
                  page === safePage
                    ? 'bg-[#8B1E3F] text-white dark:bg-[#A8284F]'
                    : 'border border-[#F0D5DC] bg-white text-[#221016] hover:bg-[#FDF2F4] dark:border-[#322d3d] dark:bg-[#24212c] dark:text-[#f5f3f7] dark:hover:bg-[#2d2938]',
                ].join(' ')}
              >
                {page}
              </button>
            ))}

            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              className="inline-flex h-8 items-center gap-1 rounded-lg border border-[#F0D5DC] bg-white px-2.5 font-semibold text-[#221016] transition hover:bg-[#FDF2F4] disabled:cursor-not-allowed disabled:opacity-40 dark:border-[#322d3d] dark:bg-[#24212c] dark:text-[#f5f3f7] dark:hover:bg-[#2d2938]"
            >
              <span>Next</span>
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
      </div>
    </section>

    <BulkActionsBar
      selectedCount={selectedLeads.length}
      savedLists={savedLists}
      onBulkStatus={handleBulkStatus}
      onBulkAddToList={handleBulkAddToList}
      onCreateListAndAdd={handleCreateListAndAdd}
      onExportSelected={handleExportSelected}
      onClearSelection={() => setSelectedIds(new Set())}
      isBusy={isBulkBusy}
    />
    </>
  );
}
