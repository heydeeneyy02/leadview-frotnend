import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { Globe, MailCheck, Phone, Users } from 'lucide-react';

export default function EmailFunnelCard({ leads = [] }) {
  const stages = useMemo(() => {
    const total = leads.length;
    const withPhone = leads.filter((l) => Boolean(l.phone)).length;
    const withWebsite = leads.filter((l) => Boolean(l.website)).length;
    const withEmail = leads.filter((l) => Boolean(l.email)).length;

    const pct = (count) => (total > 0 ? Math.round((count / total) * 100) : 0);

    return [
      {
        label: 'Total Scraped',
        count: total,
        percent: total > 0 ? 100 : 0,
        icon: Users,
        barColor: 'from-[#390D1C] to-[#8B1D3B]',
        badgeCls: 'bg-[#F9EDF1] text-[#390D1C] dark:bg-[#2A1019] dark:text-[#f5f3f7]',
      },
      {
        label: 'Has Phone Number',
        count: withPhone,
        percent: pct(withPhone),
        icon: Phone,
        barColor: 'from-[#8B1D3B] to-[#be123c]',
        badgeCls: 'bg-[#FCE7EC] text-[#8B1D3B] dark:bg-[#3A1422] dark:text-[#F7B5C3]',
      },
      {
        label: 'Has Website',
        count: withWebsite,
        percent: pct(withWebsite),
        icon: Globe,
        barColor: 'from-[#0f766e] to-[#14b8a6]',
        badgeCls: 'bg-[#F0FDFA] text-[#0f766e] dark:bg-[#0D2B28] dark:text-[#5eead4]',
      },
      {
        label: 'Email Discovered',
        count: withEmail,
        percent: pct(withEmail),
        icon: MailCheck,
        barColor: 'from-[#047857] to-[#10B981]',
        badgeCls: 'bg-[#ECFDF5] text-[#047857] dark:bg-[#0E261E] dark:text-[#34D399]',
      },
    ];
  }, [leads]);

  return (
    <motion.section
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.42, delay: 0.24 }}
      aria-label="Email Discovery and Outreach Funnel"
      className="rounded-2xl border border-[#E5C8D3] bg-white p-5 shadow-[0_1px_2px_rgba(57,13,28,0.05),0_8px_24px_rgba(57,13,28,0.05)] dark:border-[#322d3d] dark:bg-[#1c1a22] dark:shadow-[0_4px_24px_rgba(0,0,0,0.35)]"
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-base font-bold text-[#221016] dark:text-[#f5f3f7]">
            Email Discovery &amp; Outreach Funnel
          </h3>
          <p className="text-xs text-[#5D3F4B] dark:text-[#c4bed0]">
            Contactability conversion across your active filter selection
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
        {stages.map((stage, idx) => {
          const Icon = stage.icon;
          return (
            <div
              key={stage.label}
              className="rounded-xl border border-[#E5C8D3]/80 bg-[#FBF4F6] p-3.5 dark:border-[#322d3d] dark:bg-[#141318]/70"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className={`flex h-7 w-7 items-center justify-center rounded-lg ${stage.badgeCls}`}>
                    <Icon className="h-3.5 w-3.5" />
                  </span>
                  <span className="text-xs font-semibold text-[#221016] dark:text-[#f5f3f7]">
                    {stage.label}
                  </span>
                </div>
                <span className="text-xs font-extrabold tabular-nums text-[#221016] dark:text-[#f5f3f7]">
                  {stage.percent}%
                </span>
              </div>

              <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-[#EAD0D9] dark:bg-[#24212c]">
                <motion.div
                  key={`${stage.label}-${stage.percent}`}
                  initial={{ width: 0 }}
                  animate={{ width: `${stage.percent}%` }}
                  transition={{ duration: 0.6, delay: idx * 0.08, ease: [0.16, 1, 0.3, 1] }}
                  className={`h-full rounded-full bg-gradient-to-r ${stage.barColor}`}
                />
              </div>

              <div className="mt-2 text-[11px] font-medium tabular-nums text-[#5D3F4B] dark:text-[#c4bed0]">
                {stage.count} businesses
              </div>
            </div>
          );
        })}
      </div>
    </motion.section>
  );
}
