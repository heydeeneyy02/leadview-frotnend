import { motion } from 'framer-motion';
import { CheckCircle2, Globe, Palette } from 'lucide-react';
import { SCORING_MODES } from '../../utils/scoring';

const MODES = [
  {
    id: SCORING_MODES.WEB_DESIGNER,
    title: 'Web Designer Mode (No Website = Hot)',
    description:
      'Prioritizes high-rated businesses with strong review counts that currently lack a website. Ideal for web design & landing page outreach.',
    icon: Palette,
    breakdown: [
      { label: 'Rating Quality', pts: 'up to 28 pts' },
      { label: 'Review Volume', pts: 'up to 26 pts' },
      { label: 'No Website Bonus', pts: '+28 pts' },
      { label: 'Contact & 24/7', pts: 'up to 18 pts' },
    ],
  },
  {
    id: SCORING_MODES.AGENCY_SEO,
    title: 'Agency by SEO Mode (Has Website = Bonus)',
    description:
      'Prioritizes established businesses that already have a website alongside strong ratings and reviews. Ideal for local SEO, CRO, and redesign retainers.',
    icon: Globe,
    breakdown: [
      { label: 'Rating Quality', pts: 'up to 28 pts' },
      { label: 'Review Volume', pts: 'up to 26 pts' },
      { label: 'Existing Site Bonus', pts: '+26 pts' },
      { label: 'Contact & 24/7', pts: 'up to 18 pts' },
    ],
  },
];

export default function ScoringModeSelector({ scoringMode, onSelectMode }) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
      className="rounded-2xl border border-[#F0D5DC]/80 bg-white p-5 shadow-[0_1px_2px_rgba(46,11,22,0.04),0_6px_20px_rgba(46,11,22,0.04)] dark:border-[#322d3d] dark:bg-[#1c1a22] dark:shadow-[0_4px_24px_rgba(0,0,0,0.35)] lg:col-span-7"
    >
      <h2 className="text-base font-bold text-[#221016] dark:text-[#f5f3f7]">
        Lead Scoring Mode
      </h2>
      <p className="mt-0.5 text-xs text-[#6E4E58] dark:text-[#c4bed0]">
        Switching modes immediately recalculates all Lead Score rings across Dashboard, Search, Leads, and Lists.
      </p>

      <div className="mt-4 space-y-3.5">
        {MODES.map((mode) => {
          const Icon = mode.icon;
          const active = scoringMode === mode.id;
          return (
            <motion.button
              key={mode.id}
              type="button"
              whileTap={{ scale: 0.995 }}
              onClick={() => onSelectMode(mode.id)}
              className={[
                'relative flex w-full flex-col gap-3 rounded-xl border p-4 text-left transition-all',
                active
                  ? 'border-[#8B1E3F] bg-[#FDF2F4] ring-1 ring-[#F7B5C3] dark:border-[#F7B5C3] dark:bg-[#24212c] dark:ring-[#6E263D]'
                  : 'border-[#F0D5DC] bg-white hover:border-[#F7B5C3] hover:bg-[#FBF4F6] dark:border-[#322d3d] dark:bg-[#141318]/70 dark:hover:border-[#6E263D] dark:hover:bg-[#24212c]/60',
              ].join(' ')}
            >
              <div className="flex items-start gap-3">
                <div
                  className={[
                    'mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition-colors',
                    active
                      ? 'bg-[#8B1E3F] text-[#F7B5C3] dark:bg-[#A8284F] dark:text-white'
                      : 'bg-[#FDF2F4] text-[#8B1E3F] dark:bg-[#24212c] dark:text-[#F7B5C3]',
                  ].join(' ')}
                >
                  <Icon className="h-4 w-4" />
                </div>

                <div className="flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-sm font-bold text-[#221016] dark:text-[#f5f3f7]">
                      {mode.title}
                    </span>
                    {active && (
                      <motion.span
                        initial={{ opacity: 0, scale: 0.85 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.2 }}
                        className="inline-flex items-center gap-1 rounded-full bg-[#8B1E3F] px-2.5 py-0.5 text-[11px] font-semibold text-white dark:bg-[#A8284F]"
                      >
                        <CheckCircle2 className="h-3 w-3" />
                        Active
                      </motion.span>
                    )}
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-[#6E4E58] dark:text-[#c4bed0]">
                    {mode.description}
                  </p>
                </div>
              </div>

              {/* Point-breakdown preview */}
              <div className="grid grid-cols-2 gap-2 border-t border-[#F0D5DC]/80 pt-3 dark:border-[#322d3d] sm:grid-cols-4">
                {mode.breakdown.map((item) => (
                  <div
                    key={item.label}
                    className="rounded-lg border border-[#F0D5DC] bg-white px-2.5 py-1.5 dark:border-[#322d3d] dark:bg-[#1c1a22]"
                  >
                    <div className="text-[10px] font-medium text-[#6E4E58] dark:text-[#c4bed0]">
                      {item.label}
                    </div>
                    <div className="text-[11px] font-bold tabular-nums text-[#8B1E3F] dark:text-[#F7B5C3]">
                      {item.pts}
                    </div>
                  </div>
                ))}
              </div>
            </motion.button>
          );
        })}
      </div>
    </motion.section>
  );
}
