import { motion } from 'framer-motion';
import { CalendarClock, FileSpreadsheet, Rows3 } from 'lucide-react';

export default function ExportsKpiRow({
  totalExports,
  totalRowsExported,
  latestExportDate,
}) {
  const cards = [
    {
      label: 'Total Exports',
      value: String(totalExports),
      sub: 'Campaign CSV reports generated',
      icon: FileSpreadsheet,
    },
    {
      label: 'Total Rows Exported',
      value: totalRowsExported.toLocaleString(),
      sub: 'Total leads downloaded',
      icon: Rows3,
    },
    {
      label: 'Latest Export Date',
      value: latestExportDate || 'No exports yet',
      sub: latestExportDate ? 'Most recent report' : 'Run an export to begin',
      icon: CalendarClock,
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
            className="rounded-2xl border border-[#E5C8D3] bg-white p-5 shadow-[0_1px_2px_rgba(57,13,28,0.04),0_8px_24px_rgba(57,13,28,0.04)] transition hover:-translate-y-0.5 hover:border-[#C995A7] dark:border-[#322d3d] dark:bg-[#1c1a22] dark:shadow-[0_4px_24px_rgba(0,0,0,0.35)] dark:hover:border-[#6E263D]"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold text-[#5D3F4B] dark:text-[#c4bed0]">
                  {card.label}
                </p>
                <p className="mt-1.5 text-2xl font-extrabold tracking-tight tabular-nums text-[#221016] dark:text-[#f5f3f7]">
                  {card.value}
                </p>
                <p className="mt-1 text-[11px] text-[#6E4E58] dark:text-[#948ca3]">
                  {card.sub}
                </p>
              </div>
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FDF2F4] text-[#8B1E3F] ring-1 ring-[#F7B5C3]/70 dark:bg-[#24212c] dark:text-[#F7B5C3] dark:ring-[#322d3d]">
                <Icon className="h-5 w-5" />
              </div>
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}
