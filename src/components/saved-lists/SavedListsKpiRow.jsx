import { motion } from 'framer-motion';
import { Bookmark, Flame, Users } from 'lucide-react';
import { SCORING_MODES } from '../../utils/scoring';

export default function SavedListsKpiRow({
  totalLists,
  totalOrganizedLeads,
  outreachReadyHot,
  scoringMode,
}) {
  const modeLabel =
    scoringMode === SCORING_MODES.AGENCY_SEO
      ? 'Agency by SEO Mode'
      : 'Web Designer Mode';

  const cards = [
    {
      label: 'Total Saved Lists',
      value: totalLists,
      sub: 'Active outreach campaigns',
      icon: Bookmark,
    },
    {
      label: 'Total Leads Organized',
      value: totalOrganizedLeads,
      sub: 'Unique leads across lists',
      icon: Users,
    },
    {
      label: 'Outreach Ready (HOT)',
      value: outreachReadyHot,
      sub: `85+ score • ${modeLabel}`,
      icon: Flame,
      accent: true,
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
      {cards.map((card, idx) => {
        const Icon = card.icon;
        return (
          <motion.div
            key={card.label}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: 0.3,
              delay: idx * 0.06,
              ease: [0.16, 1, 0.3, 1],
            }}
            className="flex items-center gap-3.5 rounded-2xl border border-[#F0D5DC]/80 bg-white p-4 shadow-[0_1px_2px_rgba(46,11,22,0.04),0_6px_20px_rgba(46,11,22,0.04)] transition hover:-translate-y-0.5 hover:border-[#C995A7] dark:border-[#322d3d] dark:bg-[#1c1a22] dark:shadow-[0_4px_24px_rgba(0,0,0,0.35)] dark:hover:border-[#6E263D]"
          >
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#FDF2F4] text-[#8B1E3F] ring-1 ring-[#F7B5C3] dark:bg-[#24212c] dark:text-[#F7B5C3] dark:ring-[#322d3d]">
              <Icon className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <div
                className={[
                  'text-2xl font-bold leading-none tabular-nums',
                  card.accent
                    ? 'text-[#8B1E3F] dark:text-[#F7B5C3]'
                    : 'text-[#221016] dark:text-[#f5f3f7]',
                ].join(' ')}
              >
                {card.value}
              </div>
              <div className="mt-1 text-xs font-semibold text-[#221016] dark:text-[#f5f3f7]">
                {card.label}
              </div>
              <div className="mt-0.5 truncate text-[11px] text-[#6E4E58] dark:text-[#c4bed0]">
                {card.sub}
              </div>
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}
