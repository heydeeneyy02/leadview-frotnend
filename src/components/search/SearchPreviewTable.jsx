import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Check,
  ExternalLink,
  Mail,
  SlidersHorizontal,
  Star,
} from 'lucide-react';
import { useLeads } from '../../context/LeadContext';
import { CategoryBadgeIcon } from '../../utils/categoryIcons';
import ScoreRing from '../dashboard/ScoreRing';

const PREVIEW_FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'has_email', label: 'Has Email' },
  { id: 'no_website', label: 'No Website' },
  { id: 'has_website', label: 'Has Website' },
];

export default function SearchPreviewTable({ result, onBroadenFilters }) {
  const { showToast, importPreviewLeads } = useLeads();
  const navigate = useNavigate();
  const [localFilter, setLocalFilter] = useState('all');
  const [isImporting, setIsImporting] = useState(false);

  const rawLeads = useMemo(() => result?.leads || [], [result]);
  const duplicateSet = useMemo(
    () => new Set(result?.duplicateIds || []),
    [result]
  );

  // Pre-select all non-duplicate leads (or all if none are new) on mount (keyed by runId)
  const [selectedIds, setSelectedIds] = useState(() => {
    const nonDupIds = rawLeads
      .filter((l) => !duplicateSet.has(l.id))
      .map((l) => l.id);
    return new Set(nonDupIds.length > 0 ? nonDupIds : rawLeads.map((l) => l.id));
  });

  const visibleLeads = useMemo(() => {
    return rawLeads.filter((lead) => {
      if (localFilter === 'has_email') return Boolean(lead.email);
      if (localFilter === 'no_website') return !lead.website;
      if (localFilter === 'has_website') return Boolean(lead.website);
      return true;
    });
  }, [rawLeads, localFilter]);

  const stats = useMemo(() => {
    return {
      total: rawLeads.length,
      hot: rawLeads.filter((l) => l.score >= 85).length,
      emails: rawLeads.filter((l) => Boolean(l.email)).length,
      duplicates: duplicateSet.size,
    };
  }, [rawLeads, duplicateSet]);

  if (!result) return null;

  // Empty State when 0 matches found
  if (rawLeads.length === 0) {
    return (
      <motion.section
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="rounded-2xl border border-dashed border-[#E5C8D3] bg-white p-8 text-center shadow-[0_1px_2px_rgba(57,13,28,0.04)] dark:border-[#322d3d] dark:bg-[#1c1a22]"
      >
        <SlidersHorizontal className="mx-auto h-7 w-7 text-[#8B1E3F] dark:text-[#F7B5C3]" />
        <h3 className="mt-3 text-base font-bold text-[#221016] dark:text-[#f5f3f7]">
          No matching businesses found
        </h3>
        <p className="mt-1 text-xs text-[#5D3F4B] dark:text-[#c4bed0]">
          Try widening your review range, lowering minimum rating, or switching Website Filter to All.
        </p>
        <button
          type="button"
          onClick={onBroadenFilters}
          className="mt-4 inline-flex h-9 items-center gap-1.5 rounded-xl bg-[#8B1E3F] px-4 text-xs font-semibold text-white transition hover:bg-[#6E1631]"
        >
          Broaden Filters
        </button>
      </motion.section>
    );
  }

  const allVisibleSelected =
    visibleLeads.length > 0 && visibleLeads.every((l) => selectedIds.has(l.id));

  const toggleAllVisible = () => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (allVisibleSelected) {
        visibleLeads.forEach((l) => next.delete(l.id));
      } else {
        visibleLeads.forEach((l) => next.add(l.id));
      }
      return next;
    });
  };

  const toggleOne = (id) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleFetchIntoLeads = async () => {
    const selectedList = rawLeads.filter((l) => selectedIds.has(l.id));
    if (selectedList.length === 0 || isImporting) return;

    setIsImporting(true);
    try {
      const { importedCount, skippedCount } = await importPreviewLeads(selectedList);
      const catLabel =
        result.businessType && result.businessType !== 'All'
          ? `${result.businessType} `
          : '';

      const summaryMsg =
        skippedCount > 0
          ? `${importedCount} ${catLabel}lead${importedCount === 1 ? '' : 's'} fetched into Leads (${skippedCount} duplicate${skippedCount === 1 ? '' : 's'} skipped).`
          : `${importedCount} ${catLabel}lead${importedCount === 1 ? '' : 's'} fetched into Leads.`;

      showToast(summaryMsg, 'success');

      if (result.businessType && result.businessType !== 'All') {
        navigate(`/leads?category=${encodeURIComponent(result.businessType)}`);
      } else {
        navigate('/leads');
      }
    } catch (err) {
      showToast(err.message || 'Failed to import leads.', 'error');
    } finally {
      setIsImporting(false);
    }
  };

  return (
    <motion.section
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
      aria-label="Search Preview Results"
      className="rounded-2xl border border-[#E5C8D3] bg-white shadow-[0_1px_2px_rgba(57,13,28,0.05),0_8px_24px_rgba(57,13,28,0.05)] dark:border-[#322d3d] dark:bg-[#1c1a22] dark:shadow-[0_4px_24px_rgba(0,0,0,0.35)]"
    >
      {/* Top Bar: Title + Fetch into Leads CTA */}
      <div className="flex flex-col gap-3 border-b border-[#E5C8D3] px-5 py-4 dark:border-[#322d3d] sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="text-base font-bold text-[#221016] dark:text-[#f5f3f7]">
            Preview Results
          </h3>
          <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs tabular-nums text-[#5D3F4B] dark:text-[#c4bed0]">
            <span>
              Total Found: <strong className="text-[#221016] dark:text-[#f5f3f7]">{stats.total}</strong>
            </span>
            <span>
              HOT Leads (85+): <strong className="text-[#8B1E3F] dark:text-[#F7B5C3]">{stats.hot}</strong>
            </span>
            <span>
              Emails Found: <strong className="text-[#047857] dark:text-[#34D399]">{stats.emails}</strong>
            </span>
            <span>
              Already in Leads (Duplicates):{' '}
              <strong className="text-[#221016] dark:text-[#f5f3f7]">{stats.duplicates}</strong>
            </span>
          </div>
        </div>

        <button
          type="button"
          disabled={selectedIds.size === 0 || isImporting}
          onClick={handleFetchIntoLeads}
          className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-xl bg-gradient-to-b from-[#AD2B52] to-[#731633] px-4 text-xs font-semibold text-white shadow-[0_6px_16px_-4px_rgba(139,30,63,0.42),inset_0_1px_0_rgba(255,255,255,0.22)] transition hover:-translate-y-[1px] hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <span>
            {isImporting
              ? 'Fetching...'
              : `Fetch ${selectedIds.size} Leads into Leads`}
          </span>
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Local Preview Filter Pills */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E5C8D3]/70 bg-[#FBF4F6] px-5 py-2.5 dark:border-[#322d3d] dark:bg-[#141318]/70">
        <div className="flex flex-wrap items-center gap-1.5">
          {PREVIEW_FILTERS.map((f) => {
            const active = localFilter === f.id;
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => setLocalFilter(f.id)}
                className={[
                  'rounded-lg px-2.5 py-1 text-[11px] font-semibold transition',
                  active
                    ? 'bg-[#8B1E3F] text-white'
                    : 'border border-[#E5C8D3] bg-white text-[#5D3F4B] hover:text-[#8B1E3F] dark:border-[#322d3d] dark:bg-[#1c1a22] dark:text-[#c4bed0] dark:hover:text-[#F7B5C3]',
                ].join(' ')}
              >
                {f.label}
              </button>
            );
          })}
        </div>

        <span className="text-[11px] font-medium tabular-nums text-[#5D3F4B] dark:text-[#c4bed0]">
          Showing {visibleLeads.length} of {rawLeads.length}
        </span>
      </div>

      {/* Preview Table */}
      <div className="table-wrapper">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="border-b border-[#E5C8D3] bg-[#F7ECEF] text-[10px] font-bold uppercase tracking-wider text-[#5D3F4B] dark:border-[#322d3d] dark:bg-[#24212c] dark:text-[#c4bed0]">
              <th className="w-10 px-4 py-2.5">
                <button
                  type="button"
                  onClick={toggleAllVisible}
                  aria-label="Toggle select all visible leads"
                  className={[
                    'flex h-4 w-4 items-center justify-center rounded border transition',
                    allVisibleSelected
                      ? 'border-[#8B1E3F] bg-[#8B1E3F] text-white'
                      : 'border-[#C995A7] bg-white dark:border-[#4A2030] dark:bg-[#1c1a22]',
                  ].join(' ')}
                >
                  {allVisibleSelected && <Check className="h-3 w-3" />}
                </button>
              </th>
              <th className="px-3 py-2.5">Score</th>
              <th className="px-3 py-2.5">Company</th>
              <th className="px-3 py-2.5">Phone</th>
              <th className="px-3 py-2.5">Area</th>
              <th className="px-3 py-2.5">Reviews</th>
              <th className="px-3 py-2.5">Website</th>
              <th className="px-3 py-2.5">Status</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-[#E5C8D3]/70 text-xs dark:divide-[#322d3d]/80">
            {visibleLeads.map((lead, idx) => {
              const isSelected = selectedIds.has(lead.id);
              const isDupe = duplicateSet.has(lead.id);
              return (
                <motion.tr
                  key={lead.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.22,
                    delay: Math.min(idx * 0.025, 0.25),
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  onClick={() => toggleOne(lead.id)}
                  className="cursor-pointer transition-colors hover:bg-[#FDF2F4]/70 dark:hover:bg-[#24212c]/70"
                >
                  <td className="px-4 py-2.5">
                    <span
                      className={[
                        'flex h-4 w-4 items-center justify-center rounded border transition',
                        isSelected
                          ? 'border-[#8B1E3F] bg-[#8B1E3F] text-white'
                          : 'border-[#C995A7] bg-white dark:border-[#4A2030] dark:bg-[#1c1a22]',
                      ].join(' ')}
                    >
                      {isSelected && <Check className="h-3 w-3" />}
                    </span>
                  </td>

                  <td className="whitespace-nowrap px-3 py-2.5">
                    <ScoreRing score={lead.score} />
                  </td>

                  <td className="px-3 py-2.5">
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#FDF2F4] text-[#8B1E3F] ring-1 ring-[#F7B5C3]/70 dark:bg-[#24212c] dark:text-[#F7B5C3] dark:ring-[#322d3d]">
                        <CategoryBadgeIcon category={lead.category} className="h-4 w-4" />
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="max-w-[180px] truncate font-semibold text-[#221016] dark:text-[#f5f3f7]">
                            {lead.company}
                          </span>
                          {isDupe && (
                            <span className="rounded-full bg-[#FEF3C7] px-2 py-0.5 text-[10px] font-semibold text-[#92400E] dark:bg-[#352410] dark:text-[#FCD34D]">
                              In Leads
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] text-[#5D3F4B] dark:text-[#c4bed0]">
                          {lead.category} • {lead.area ? `${lead.area}, ` : ''}
                          {lead.city}
                        </div>
                      </div>
                    </div>
                  </td>

                  <td className="whitespace-nowrap px-3 py-2.5">
                    <div className="font-mono text-[11px] tabular-nums text-[#221016] dark:text-[#f5f3f7]">
                      {lead.phone || 'No phone'}
                    </div>
                    <div className="mt-0.5 flex items-center gap-1 text-[10px] text-[#5D3F4B] dark:text-[#c4bed0]">
                      <Mail className="h-2.5 w-2.5 shrink-0" />
                      {lead.email ? (
                        <span className="max-w-[160px] truncate font-medium text-[#047857] dark:text-[#34D399]">
                          {lead.email}
                        </span>
                      ) : (
                        <span className="italic opacity-75">Not listed</span>
                      )}
                    </div>
                  </td>

                  <td className="whitespace-nowrap px-3 py-2.5 text-[11px] text-[#5D3F4B] dark:text-[#c4bed0]">
                    {lead.area || '-'}
                  </td>

                  <td className="whitespace-nowrap px-3 py-2.5">
                    <span className="font-semibold tabular-nums text-[#221016] dark:text-[#f5f3f7]">
                      {lead.reviews}
                    </span>{' '}
                    <span className="inline-flex items-center gap-0.5 rounded-md bg-[#FDF6EC] px-1.5 py-0.5 text-[11px] font-semibold tabular-nums text-[#221016] ring-1 ring-[#C89B6D]/30 dark:bg-[#2B1F16] dark:text-[#f5f3f7]">
                      <Star className="h-3 w-3 fill-[#C89B6D] text-[#C89B6D]" />
                      {lead.rating.toFixed(1)}
                    </span>
                  </td>

                  <td className="whitespace-nowrap px-3 py-2.5">
                    {lead.website ? (
                      <a
                        href={lead.website}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="inline-flex items-center gap-1 font-semibold text-[#8B1E3F] hover:underline dark:text-[#F7B5C3]"
                      >
                        <span className="max-w-[120px] truncate">
                          {lead.website.replace(/^https?:\/\//, '')}
                        </span>
                        <ExternalLink className="h-3 w-3 shrink-0" />
                      </a>
                    ) : (
                      <span className="inline-flex rounded-full border border-[#E5C8D3] bg-[#FBF4F6] px-2 py-0.5 text-[11px] font-medium text-[#5D3F4B] dark:border-[#322d3d] dark:bg-[#24212c] dark:text-[#c4bed0]">
                        No Website
                      </span>
                    )}
                  </td>

                  <td className="whitespace-nowrap px-3 py-2.5">
                    {isDupe ? (
                      <span className="inline-flex rounded-full bg-[#FEF3C7] px-2.5 py-0.5 text-[11px] font-semibold text-[#92400E] dark:bg-[#352410] dark:text-[#FCD34D]">
                        Duplicate
                      </span>
                    ) : (
                      <span className="inline-flex rounded-full bg-[#FCE7EC] px-2.5 py-0.5 text-[11px] font-semibold text-[#8B1E3F] dark:bg-[#3A1422] dark:text-[#F7B5C3]">
                        New
                      </span>
                    )}
                  </td>
                </motion.tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </motion.section>
  );
}
