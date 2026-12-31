import { AnimatePresence, motion } from 'framer-motion';
import { GitCompareArrows, Trophy, X } from 'lucide-react';
import { SCORING_MODES } from '../../utils/scoring';

function computeScanMetrics(scan, leads, scoringMode) {
  const inferredMode =
    scan.websiteFilter === 'has_website'
      ? SCORING_MODES.AGENCY_SEO
      : scan.websiteFilter === 'no_website'
      ? SCORING_MODES.WEB_DESIGNER
      : scoringMode;

  const modeLabel =
    inferredMode === SCORING_MODES.AGENCY_SEO
      ? 'Agency by SEO Mode'
      : 'Web Designer Mode';

  // Prefer leads explicitly linked to this run; fallback to category+city match
  let runLeads = leads.filter((l) => l.lastSearchRunId === scan.id);
  if (runLeads.length === 0) {
    runLeads = leads.filter((l) => {
      if (
        scan.businessType &&
        scan.businessType !== 'All' &&
        l.category !== scan.businessType
      ) {
        return false;
      }
      if (
        Array.isArray(scan.cities) &&
        scan.cities.length > 0 &&
        !scan.cities.includes(l.city)
      ) {
        return false;
      }
      return true;
    });
  }

  const totalFound = scan.matched ?? runLeads.length;
  const hotCount = runLeads.filter((l) => l.score >= 85).length;
  const noWebsiteCount = runLeads.filter((l) => l.website === null).length;
  const hasWebsiteCount = runLeads.filter((l) => Boolean(l.website)).length;
  const emailsFound =
    scan.emailsFound ?? runLeads.filter((l) => Boolean(l.email)).length;
  const emailRate =
    totalFound > 0 ? Math.min(100, Math.round((emailsFound / totalFound) * 100)) : 0;

  return {
    title: scan.businessType === 'All' ? 'All Categories' : scan.businessType,
    cities:
      Array.isArray(scan.cities) && scan.cities.length > 0
        ? scan.cities.join(', ')
        : 'All Cities',
    modeLabel,
    inferredMode,
    totalFound,
    hotCount,
    noWebsiteCount,
    hasWebsiteCount,
    emailsFound,
    emailRate,
  };
}

const WIN_BADGE =
  'rounded-lg bg-[#ECFDF5] px-2.5 py-1 font-bold text-[#047857] ring-1 ring-[#10B981]/30 dark:bg-[#0E261E] dark:text-[#34D399]';
const NEUTRAL_BADGE =
  'px-2.5 py-1 font-semibold text-[#221016] dark:text-[#f5f3f7]';

export default function CompareScansModal({
  open,
  scans,
  leads,
  scoringMode,
  onClose,
}) {
  if (!open || !scans || scans.length !== 2) return null;

  const [scanA, scanB] = scans;
  const mA = computeScanMetrics(scanA, leads, scoringMode);
  const mB = computeScanMetrics(scanB, leads, scoringMode);

  const oppA =
    mA.inferredMode === SCORING_MODES.AGENCY_SEO
      ? mA.hasWebsiteCount
      : mA.noWebsiteCount;
  const oppB =
    mB.inferredMode === SCORING_MODES.AGENCY_SEO
      ? mB.hasWebsiteCount
      : mB.noWebsiteCount;

  const rows = [
    {
      label: 'Query & City',
      valA: `${mA.title} • ${mA.cities}`,
      valB: `${mB.title} • ${mB.cities}`,
      winA: false,
      winB: false,
    },
    {
      label: 'Scoring Mode',
      valA: mA.modeLabel,
      valB: mB.modeLabel,
      winA: false,
      winB: false,
    },
    {
      label: 'Total Leads Found',
      valA: `${mA.totalFound}`,
      valB: `${mB.totalFound}`,
      winA: mA.totalFound > mB.totalFound,
      winB: mB.totalFound > mA.totalFound,
    },
    {
      label: 'HOT Leads (85+)',
      valA: `${mA.hotCount}`,
      valB: `${mB.hotCount}`,
      winA: mA.hotCount > mB.hotCount,
      winB: mB.hotCount > mA.hotCount,
    },
    {
      label: 'No-Website vs Has-Website',
      valA: `${mA.noWebsiteCount} No-Web / ${mA.hasWebsiteCount} Has-Web`,
      valB: `${mB.noWebsiteCount} No-Web / ${mB.hasWebsiteCount} Has-Web`,
      winA: oppA > oppB,
      winB: oppB > oppA,
    },
    {
      label: 'Email Discovery Rate (%)',
      valA: `${mA.emailRate}% (${mA.emailsFound}/${mA.totalFound})`,
      valB: `${mB.emailRate}% (${mB.emailsFound}/${mB.totalFound})`,
      winA: mA.emailRate > mB.emailRate,
      winB: mB.emailRate > mA.emailRate,
    },
  ];

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-[#221016]/50 backdrop-blur-[2px]"
        />

        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 12 }}
          transition={{ duration: 0.2 }}
          role="dialog"
          aria-modal="true"
          aria-labelledby="compare-scans-title"
          className="relative z-10 w-full max-w-3xl overflow-hidden rounded-2xl border border-[#E5C8D3] bg-white shadow-2xl dark:border-[#322d3d] dark:bg-[#1c1a22]"
        >
          <div className="flex items-start justify-between gap-3 border-b border-[#F0D5DC] px-6 py-4 dark:border-[#322d3d]">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#FDF2F4] text-[#8B1E3F] ring-1 ring-[#F7B5C3] dark:bg-[#24212c] dark:text-[#F7B5C3] dark:ring-[#322d3d]">
                <GitCompareArrows className="h-4 w-4" />
              </div>
              <div>
                <h3
                  id="compare-scans-title"
                  className="text-base font-bold text-[#221016] dark:text-[#f5f3f7]"
                >
                  Compare Scans Side by Side
                </h3>
                <p className="text-xs text-[#6E4E58] dark:text-[#c4bed0]">
                  Higher-performing metrics are highlighted in emerald.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close compare modal"
              className="rounded-lg p-1.5 text-[#6E4E58] transition hover:bg-[#FDF2F4] hover:text-[#8B1E3F] dark:text-[#c4bed0] dark:hover:bg-[#24212c]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="overflow-x-auto p-5">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-[#F0D5DC] text-[11px] font-bold uppercase tracking-wider text-[#6E4E58] dark:border-[#322d3d] dark:text-[#c4bed0]">
                  <th className="py-2.5 pr-4">Metric</th>
                  <th className="px-3 py-2.5 text-[#8B1E3F] dark:text-[#F7B5C3]">
                    Scan A - {mA.title}
                  </th>
                  <th className="px-3 py-2.5 text-[#8B1E3F] dark:text-[#F7B5C3]">
                    Scan B - {mB.title}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0D5DC]/70 dark:divide-[#322d3d]/80">
                {rows.map((row) => (
                  <tr key={row.label}>
                    <td className="py-3 pr-4 font-semibold text-[#5D3F4B] dark:text-[#c4bed0]">
                      {row.label}
                    </td>
                    <td className="px-3 py-3 tabular-nums">
                      <span
                        className={[
                          'inline-flex items-center gap-1.5',
                          row.winA ? WIN_BADGE : NEUTRAL_BADGE,
                        ].join(' ')}
                      >
                        {row.winA && <Trophy className="h-3 w-3 shrink-0" />}
                        {row.valA}
                      </span>
                    </td>
                    <td className="px-3 py-3 tabular-nums">
                      <span
                        className={[
                          'inline-flex items-center gap-1.5',
                          row.winB ? WIN_BADGE : NEUTRAL_BADGE,
                        ].join(' ')}
                      >
                        {row.winB && <Trophy className="h-3 w-3 shrink-0" />}
                        {row.valB}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
