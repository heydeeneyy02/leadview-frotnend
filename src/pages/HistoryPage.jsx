import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion, MotionConfig } from 'framer-motion';
import { GitCompareArrows, History, Plus, Search, Trash2, X } from 'lucide-react';
import { useLeads } from '../context/LeadContext';
import { SCORING_MODES } from '../utils/scoring';
import HistoryKpiRow from '../components/history/HistoryKpiRow';
import HistoryTimelineCard from '../components/history/HistoryTimelineCard';
import CompareScansModal from '../components/history/CompareScansModal';

const DELETED_HISTORY_KEY = 'leadfinder_deleted_history_ids';

function readDeletedHistoryIds() {
  try {
    const parsed = JSON.parse(localStorage.getItem(DELETED_HISTORY_KEY) || '[]');
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function HistoryPage() {
  const {
    history,
    leads,
    scoringMode,
    totalCredits,
    creditsLeft,
    setFilters,
    showToast,
  } = useLeads();
  const navigate = useNavigate();

  const [query, setQuery] = useState('');
  const [modeFilter, setModeFilter] = useState('all');
  const [confirmClear, setConfirmClear] = useState(false);
  const [deletedIds, setDeletedIds] = useState(() => readDeletedHistoryIds());
  const [compareIds, setCompareIds] = useState([]);
  const [compareOpen, setCompareOpen] = useState(false);

  const visibleHistory = useMemo(() => {
    const hidden = new Set(deletedIds);
    return [...history]
      .filter((item) => !hidden.has(item.id))
      .sort((a, b) => {
        const ta = a.createdAt ? new Date(a.createdAt).getTime() : 0;
        const tb = b.createdAt ? new Date(b.createdAt).getTime() : 0;
        if (tb !== ta) return tb - ta;
        return (b.id || 0) - (a.id || 0);
      });
  }, [history, deletedIds]);

  const filteredHistory = useMemo(() => {
    const q = query.trim().toLowerCase();
    return visibleHistory.filter((item) => {
      const inferredMode =
        item.websiteFilter === 'has_website'
          ? SCORING_MODES.AGENCY_SEO
          : item.websiteFilter === 'no_website'
          ? SCORING_MODES.WEB_DESIGNER
          : scoringMode;

      if (modeFilter !== 'all' && inferredMode !== modeFilter) return false;

      if (q) {
        const hay = [
          item.businessType,
          ...(item.cities || []),
          item.websiteFilter,
        ]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [visibleHistory, query, modeFilter, scoringMode]);

  const totalExtracted = useMemo(
    () => visibleHistory.reduce((sum, item) => sum + (item.matched || 0), 0),
    [visibleHistory]
  );

  const creditsUsed = Math.max(0, totalCredits - creditsLeft);

  const persistDeleted = (nextIds) => {
    setDeletedIds(nextIds);
    try {
      localStorage.setItem(DELETED_HISTORY_KEY, JSON.stringify(nextIds));
    } catch {
      // Ignore storage errors
    }
  };

  const handleDeleteOne = (runId) => {
    if (!deletedIds.includes(runId)) {
      persistDeleted([...deletedIds, runId]);
      setCompareIds((prev) => prev.filter((id) => id !== runId));
      showToast('Search run removed from history.', 'success');
    }
  };

  const handleToggleCompare = (runId) => {
    setCompareIds((prev) => {
      if (prev.includes(runId)) return prev.filter((id) => id !== runId);
      if (prev.length >= 2) return prev;
      return [...prev, runId];
    });
  };

  const compareScans = useMemo(
    () =>
      compareIds
        .map((id) => visibleHistory.find((item) => item.id === id))
        .filter(Boolean),
    [compareIds, visibleHistory]
  );

  const handleClearAll = () => {
    const allIds = Array.from(
      new Set([...deletedIds, ...history.map((h) => h.id)])
    );
    persistDeleted(allIds);
    setConfirmClear(false);
    showToast('Search history cleared.', 'success');
  };

  const handleViewInLeads = (item) => {
    const params = new URLSearchParams();
    if (item.businessType && item.businessType !== 'All') {
      params.set('category', item.businessType);
    }
    if (Array.isArray(item.cities) && item.cities.length === 1) {
      params.set('city', item.cities[0]);
    }
    const qs = params.toString();
    navigate(qs ? `/leads?${qs}` : '/leads');
  };

  const handleRerun = (item) => {
    setFilters({
      businessType: item.businessType || 'All',
      cities: Array.isArray(item.cities) ? item.cities : [],
      reviewsRange: Array.isArray(item.reviewsRange)
        ? item.reviewsRange
        : [0, 300],
      minRating: item.minRating ?? 0,
      websiteFilter: item.websiteFilter || 'all',
    });
    showToast('Search filters loaded - click Search Leads to run.', 'success');
    navigate('/search');
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="space-y-5">
        {/* Top Filter Bar (No Duplicate Title) */}
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative w-full sm:w-64">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#6E4E58] dark:text-[#c4bed0]" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Filter history by category or city..."
                className="h-10 w-full rounded-xl border border-[#E5C8D3] bg-white pl-8 pr-3 text-xs text-[#221016] placeholder-[#6E4E58]/70 outline-none transition focus:border-[#8B1E3F] focus:ring-2 focus:ring-[#8B1E3F]/15 dark:border-[#322d3d] dark:bg-[#1c1a22] dark:text-[#f5f3f7] dark:placeholder-[#c4bed0]/70 dark:focus:border-[#F7B5C3]"
              />
            </div>

            <div className="inline-flex rounded-xl border border-[#E5C8D3] bg-white p-1 dark:border-[#322d3d] dark:bg-[#1c1a22]">
              {[
                { id: 'all', label: 'All' },
                { id: SCORING_MODES.WEB_DESIGNER, label: 'Web Designer' },
                { id: SCORING_MODES.AGENCY_SEO, label: 'Agency by SEO' },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setModeFilter(opt.id)}
                  className={[
                    'rounded-lg px-2.5 py-1.5 text-xs font-semibold transition',
                    modeFilter === opt.id
                      ? 'bg-[#8B1E3F] text-white'
                      : 'text-[#5D3F4B] hover:text-[#8B1E3F] dark:text-[#c4bed0]',
                  ].join(' ')}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {visibleHistory.length > 0 &&
              (confirmClear ? (
                <div className="inline-flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={handleClearAll}
                    className="h-10 rounded-xl bg-[#DC2626] px-3.5 text-xs font-semibold text-white transition hover:bg-[#B91C1C]"
                  >
                    Confirm Clear
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmClear(false)}
                    className="h-10 rounded-xl border border-[#E5C8D3] bg-white px-3 text-xs font-semibold text-[#5D3F4B] dark:border-[#322d3d] dark:bg-[#1c1a22] dark:text-[#c4bed0]"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmClear(true)}
                  className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-[#E5C8D3] bg-white px-3.5 text-xs font-semibold text-[#6E4E58] transition hover:border-[#DC2626]/40 hover:text-[#DC2626] dark:border-[#322d3d] dark:bg-[#1c1a22] dark:text-[#c4bed0]"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Clear History</span>
                </button>
              ))}

            <button
              type="button"
              onClick={() => navigate('/search')}
              className="inline-flex h-10 items-center gap-2 rounded-xl bg-gradient-to-b from-[#AD2B52] to-[#731633] px-4 text-xs font-semibold text-white shadow-[0_6px_16px_-4px_rgba(139,30,63,0.42),inset_0_1px_0_rgba(255,255,255,0.22)] transition hover:-translate-y-[1px] hover:brightness-110"
            >
              <Plus className="h-4 w-4" />
              <span>New Search</span>
            </button>
          </div>
        </div>

        {/* Animated KPI Summary Row */}
        <HistoryKpiRow
          totalScans={visibleHistory.length}
          totalExtracted={totalExtracted}
          creditsUsed={creditsUsed}
        />

        {/* Scan History Timeline */}
        {visibleHistory.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#E5C8D3] bg-white px-6 py-14 text-center shadow-[0_1px_2px_rgba(46,11,22,0.04)] dark:border-[#322d3d] dark:bg-[#1c1a22]">
            <History className="mx-auto h-8 w-8 text-[#8B1E3F] dark:text-[#F7B5C3]" />
            <h3 className="mt-3 text-sm font-bold text-[#221016] dark:text-[#f5f3f7]">
              No search scans recorded yet
            </h3>
            <p className="mt-1 text-xs text-[#6E4E58] dark:text-[#c4bed0]">
              Run a live business discovery scan to see your scan timeline and quick re-run presets here.
            </p>
            <button
              type="button"
              onClick={() => navigate('/search')}
              className="mt-4 inline-flex h-9 items-center gap-1.5 rounded-xl bg-gradient-to-b from-[#AD2B52] to-[#731633] px-4 text-xs font-semibold text-white shadow-sm transition hover:brightness-110"
            >
              <span>Run Your First Search</span>
            </button>
          </div>
        ) : filteredHistory.length === 0 ? (
          <div className="rounded-2xl border border-[#F0D5DC] bg-white px-6 py-10 text-center text-xs text-[#6E4E58] dark:border-[#322d3d] dark:bg-[#1c1a22] dark:text-[#c4bed0]">
            No scan runs match your current filter.
          </div>
        ) : (
          <div className="space-y-3">
            <AnimatePresence>
              {filteredHistory.map((item, idx) => (
                <HistoryTimelineCard
                  key={item.id}
                  item={item}
                  index={idx}
                  scoringMode={scoringMode}
                  isSelected={compareIds.includes(item.id)}
                  compareDisabled={compareIds.length >= 2}
                  onToggleCompare={handleToggleCompare}
                  onViewInLeads={handleViewInLeads}
                  onRerun={handleRerun}
                  onDelete={handleDeleteOne}
                />
              ))}
            </AnimatePresence>
          </div>
        )}

        {/* Floating Compare 2 Scans Button */}
        <AnimatePresence>
          {compareScans.length === 2 && (
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 18 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              className="sticky bottom-4 z-30 mx-auto flex w-fit items-center gap-2 rounded-2xl border border-[#8B1E3F]/40 bg-[#2E0B16] px-4 py-2.5 text-white shadow-[0_14px_36px_rgba(46,11,22,0.45)] dark:border-[#F7B5C3]/30 dark:bg-[#1c1a22]"
            >
              <button
                type="button"
                onClick={() => setCompareOpen(true)}
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-b from-[#AD2B52] to-[#731633] px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:brightness-110"
              >
                <GitCompareArrows className="h-3.5 w-3.5" />
                <span>Compare 2 Scans</span>
              </button>

              <button
                type="button"
                onClick={() => setCompareIds([])}
                aria-label="Clear compare selection"
                className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-white/15 text-white/80 transition hover:bg-white/10 hover:text-white"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Side-by-Side Compare Modal */}
        <CompareScansModal
          open={compareOpen}
          scans={compareScans}
          leads={leads}
          scoringMode={scoringMode}
          onClose={() => setCompareOpen(false)}
        />
      </div>
    </MotionConfig>
  );
}
