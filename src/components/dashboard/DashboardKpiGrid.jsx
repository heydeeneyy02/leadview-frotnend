import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowUpRight, Flame, Globe, GlobeLock, MailCheck, Users } from 'lucide-react';

function CountUpNumber({ target, suffix = '' }) {
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let rafId = null;
    const duration = prefersReduced ? 0 : 480;
    const startTime = performance.now();

    const tick = (now) => {
      if (duration === 0) {
        setDisplay(target);
        return;
      }
      const progress = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(target * eased));
      if (progress < 1) {
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, [target]);

  return (
    <span className="tabular-nums">
      {display}
      {suffix}
    </span>
  );
}

export default function DashboardKpiGrid({
  metrics,
  isLoading = false,
  isAgencySeoMode = false,
}) {
  const navigate = useNavigate();

  const {
    totalLeads = 0,
    hotLeads = 0,
    noWebsiteLeads = 0,
    hasWebsiteLeads = 0,
    emailsFound = 0,
    emailRate = 0,
  } = metrics;

  const cards = [
    {
      key: 'total',
      title: 'Total Leads',
      value: totalLeads,
      suffix: '',
      subtitle: 'Active businesses in pipeline',
      icon: Users,
      iconBg: 'bg-[#F9EDF1] text-[#9E2049] ring-[#E9B9C9]/70 dark:bg-[#2A1019] dark:text-[#F7B5C3] dark:ring-[#4A1C2D]',
      accentText: 'text-[#221016] dark:text-[#f5f3f7]',
      to: '/leads',
    },
    {
      key: 'hot',
      title: 'HOT Leads (85+)',
      value: hotLeads,
      suffix: '',
      subtitle: 'High-priority conversion targets',
      icon: Flame,
      iconBg: 'bg-[#FCE7EC] text-[#8B1E3F] ring-[#F7B5C3] dark:bg-[#3A1422] dark:text-[#F7B5C3] dark:ring-[#6E263D]',
      accentText: 'text-[#8B1E3F] dark:text-[#F7B5C3]',
      to: '/leads?filter=hot',
    },
    isAgencySeoMode
      ? {
          key: 'haswebsite',
          title: 'Has-Website Opportunities',
          value: hasWebsiteLeads,
          suffix: '',
          subtitle: 'Businesses with a live website',
          icon: Globe,
          iconBg: 'bg-[#F0FDFA] text-[#0f766e] ring-[#0f766e]/25 dark:bg-[#0D2B28] dark:text-[#5eead4] dark:ring-[#14b8a6]/30',
          accentText: 'text-[#0f766e] dark:text-[#5eead4]',
          to: '/leads?website=has',
        }
      : {
          key: 'nowebsite',
          title: 'No-Website Opportunities',
          value: noWebsiteLeads,
          suffix: '',
          subtitle: 'Businesses missing a website',
          icon: GlobeLock,
          iconBg: 'bg-[#FDF6EC] text-[#C89B6D] ring-[#C89B6D]/30 dark:bg-[#2B1F16] dark:text-[#D9B084] dark:ring-[#C89B6D]/25',
          accentText: 'text-[#221016] dark:text-[#f5f3f7]',
          to: '/leads?website=none',
        },
    {
      key: 'emails',
      title: 'Emails Discovered Rate',
      value: emailRate,
      suffix: '%',
      subtitle: `${emailsFound} / ${totalLeads} verified contacts`,
      icon: MailCheck,
      iconBg: 'bg-[#ECFDF5] text-[#047857] ring-[#10B981]/30 dark:bg-[#0E261E] dark:text-[#34D399] dark:ring-[#10B981]/30',
      accentText: 'text-[#047857] dark:text-[#34D399]',
      to: '/leads',
    },
  ];

  return (
    <section
      aria-label="Key Performance Metrics"
      className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
    >
      {cards.map((card, idx) => {
        const Icon = card.icon;
        return (
          <motion.button
            key={card.key}
            type="button"
            onClick={() => navigate(card.to)}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.38, delay: idx * 0.06, ease: [0.16, 1, 0.3, 1] }}
            className="group flex flex-col justify-between rounded-2xl border border-[#E5C8D3] bg-white p-5 text-left shadow-[0_1px_2px_rgba(57,13,28,0.05),0_8px_24px_rgba(57,13,28,0.05)] transition-all duration-200 hover:-translate-y-1 hover:border-[#9E2049]/50 hover:shadow-[0_12px_28px_-6px_rgba(139,30,63,0.16)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9E2049]/40 dark:border-[#322d3d] dark:bg-[#1c1a22] dark:shadow-[0_4px_24px_rgba(0,0,0,0.35)] dark:hover:border-[#F7B5C3]/45 dark:hover:shadow-[0_12px_28px_-6px_rgba(247,181,195,0.14)]"
          >
            <div className="flex w-full items-start justify-between gap-3">
              <div
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ring-1 ${card.iconBg}`}
              >
                <Icon className="h-5 w-5" />
              </div>

              <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-[#6E4E58] opacity-60 transition-all group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:bg-[#FDF2F4] group-hover:text-[#8B1E3F] group-hover:opacity-100 dark:text-[#c4bed0] dark:group-hover:bg-[#24212c] dark:group-hover:text-[#F7B5C3]">
                <ArrowUpRight className="h-4 w-4" />
              </span>
            </div>

            <div className="mt-4">
              <div className="text-xs font-semibold text-[#5D3F4B] dark:text-[#c4bed0]">
                {card.title}
              </div>
              <div className={`mt-1 text-3xl font-extrabold tracking-tight ${card.accentText}`}>
                {isLoading ? (
                  <span className="inline-block h-8 w-16 animate-pulse rounded-lg bg-[#F6E9EE] dark:bg-[#24212c]" />
                ) : (
                  <CountUpNumber target={card.value} suffix={card.suffix} />
                )}
              </div>
              <p className="mt-1.5 text-[11px] font-medium text-[#6E4E58] dark:text-[#c4bed0]">
                {card.subtitle}
              </p>
            </div>
          </motion.button>
        );
      })}
    </section>
  );
}
