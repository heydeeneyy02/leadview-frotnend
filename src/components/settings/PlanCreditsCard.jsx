import { motion } from 'framer-motion';
import { FileSpreadsheet, Radar, Users, Zap } from 'lucide-react';

export default function PlanCreditsCard({
  creditsLeft,
  totalCredits,
  scansCount,
  leadsCount,
  exportsCount,
}) {
  const safeTotal = Math.max(1, totalCredits || 500);
  const usedCredits = Math.max(0, safeTotal - creditsLeft);
  const remainingPct = Math.max(
    0,
    Math.min(100, Math.round((creditsLeft / safeTotal) * 100))
  );
  const usedPct = 100 - remainingPct;

  const breakdown = [
    {
      label: 'Live Lead Scans',
      value: `${scansCount} scan${scansCount === 1 ? '' : 's'}`,
      pct: Math.min(100, Math.max(6, scansCount * 8)),
      icon: Radar,
      barClass: 'bg-[#8B1E3F] dark:bg-[#A8284F]',
    },
    {
      label: 'Total Saved Leads',
      value: `${leadsCount} lead${leadsCount === 1 ? '' : 's'}`,
      pct: Math.min(100, Math.max(6, Math.round((leadsCount / 100) * 100))),
      icon: Users,
      barClass: 'bg-[#B94A6B] dark:bg-[#D47491]',
    },
    {
      label: 'Exported Reports',
      value: `${exportsCount} CSV${exportsCount === 1 ? '' : 's'}`,
      pct: Math.min(100, Math.max(6, exportsCount * 12)),
      icon: FileSpreadsheet,
      barClass: 'bg-[#D47491] dark:bg-[#F7B5C3]',
    },
  ];

  return (
    <motion.section
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: 0.06, ease: [0.16, 1, 0.3, 1] }}
      className="flex flex-col justify-between rounded-2xl border border-[#F0D5DC]/80 bg-white p-5 shadow-[0_1px_2px_rgba(46,11,22,0.04),0_6px_20px_rgba(46,11,22,0.04)] dark:border-[#322d3d] dark:bg-[#1c1a22] dark:shadow-[0_4px_24px_rgba(0,0,0,0.35)] lg:col-span-5"
    >
      <div>
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-base font-bold text-[#221016] dark:text-[#f5f3f7]">
            Plan &amp; Monthly Credits
          </h2>
          <span className="inline-flex items-center gap-1 rounded-full bg-[#FDF2F4] px-2.5 py-0.5 text-[11px] font-bold text-[#8B1E3F] ring-1 ring-[#F7B5C3] dark:bg-[#24212c] dark:text-[#F7B5C3] dark:ring-[#322d3d]">
            <Zap className="h-3 w-3 fill-current" />
            Pro Plan
          </span>
        </div>
        <p className="mt-0.5 text-xs text-[#6E4E58] dark:text-[#c4bed0]">
          Credits reset on the 1st of every billing cycle.
        </p>

        {/* Main Credit Meter */}
        <div className="mt-5 rounded-xl border border-[#F0D5DC] bg-[#FBF4F6] p-4 dark:border-[#322d3d] dark:bg-[#141318]">
          <div className="flex items-baseline justify-between">
            <div>
              <span className="text-2xl font-extrabold tabular-nums text-[#221016] dark:text-[#f5f3f7]">
                {usedCredits}
              </span>
              <span className="ml-1.5 text-xs font-medium text-[#6E4E58] dark:text-[#c4bed0]">
                / {safeTotal} used ({creditsLeft} left)
              </span>
            </div>
            <span className="text-xs font-bold tabular-nums text-[#8B1E3F] dark:text-[#F7B5C3]">
              {usedPct}%
            </span>
          </div>

          <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-[#F0D5DC] dark:bg-[#322d3d]">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${remainingPct}%` }}
              transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
              className="h-full rounded-full bg-gradient-to-r from-[#9B2347] to-[#741633] dark:from-[#F7B5C3] dark:to-[#A8284F]"
            />
          </div>
          <div className="mt-1.5 flex justify-between text-[11px] tabular-nums text-[#6E4E58] dark:text-[#c4bed0]">
            <span>Remaining capacity</span>
            <span className="font-semibold text-[#221016] dark:text-[#f5f3f7]">
              {remainingPct}%
            </span>
          </div>
        </div>

        {/* Live Usage Breakdown */}
        <div className="mt-5 space-y-3.5">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[#6E4E58] dark:text-[#c4bed0]">
            Workspace Activity
          </h3>

          {breakdown.map((row, idx) => {
            const Icon = row.icon;
            return (
              <div key={row.label}>
                <div className="mb-1 flex items-center justify-between text-xs">
                  <span className="inline-flex items-center gap-1.5 font-medium text-[#221016] dark:text-[#f5f3f7]">
                    <Icon className="h-3.5 w-3.5 text-[#8B1E3F] dark:text-[#F7B5C3]" />
                    {row.label}
                  </span>
                  <span className="font-semibold tabular-nums text-[#6E4E58] dark:text-[#c4bed0]">
                    {row.value}
                  </span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#F0D5DC]/70 dark:bg-[#322d3d]">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${row.pct}%` }}
                    transition={{
                      duration: 0.5,
                      delay: 0.1 + idx * 0.06,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                    className={`h-full rounded-full ${row.barClass}`}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="mt-6 border-t border-[#F0D5DC] pt-4 dark:border-[#322d3d]">
        <button
          type="button"
          className="w-full rounded-xl bg-gradient-to-r from-[#9B2347] to-[#741633] px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:-translate-y-[1px] hover:shadow-md active:translate-y-0 dark:from-[#A8284F] dark:to-[#8B1E3F]"
        >
          Upgrade to Agency Unlimited &rarr;
        </button>
      </div>
    </motion.section>
  );
}
