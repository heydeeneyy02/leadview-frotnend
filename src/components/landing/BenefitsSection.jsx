import { useEffect, useRef, useState } from 'react';
import { motion, useInView } from 'framer-motion';
import { Award, Download, MailCheck, Zap } from 'lucide-react';
import { LandingCard } from './ui';

function AnimatedNumber({ target, suffix = '' }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, amount: 0.5 });
  const prefersReduced =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const [val, setVal] = useState(prefersReduced ? target : 0);

  useEffect(() => {
    if (!inView || prefersReduced) return;

    let frame = 0;
    const totalFrames = 24;
    const timer = setInterval(() => {
      frame += 1;
      const next = Math.round((target * frame) / totalFrames);
      setVal(next);
      if (frame >= totalFrames) {
        clearInterval(timer);
        setVal(target);
      }
    }, 24);
    return () => clearInterval(timer);
  }, [inView, target, prefersReduced]);

  return (
    <span ref={ref} className="tabular-nums">
      {val}
      {suffix}
    </span>
  );
}

const CAPABILITY_METRICS = [
  {
    value: 500,
    suffix: '',
    label: 'Monthly Credits Included',
    detail: 'Track live credit usage per discovery run inside your workspace.',
    icon: Zap,
  },
  {
    value: 100,
    suffix: 'pt',
    label: 'Dynamic Lead Scoring',
    detail: 'Automatic 0–100 scoring across Web Designer and Agency by SEO modes.',
    icon: Award,
  },
  {
    value: 3,
    suffix: '-Tier',
    label: 'Email Discovery Pipeline',
    detail: 'Website crawl + Hunter/Apollo adapter + honest manual fallback.',
    icon: MailCheck,
  },
  {
    value: 15,
    suffix: ' cols',
    label: 'Structured CSV Export',
    detail: 'UTF-8 CSV downloads including Score, Email, Email Source, and Notes.',
    icon: Download,
  },
];

export default function BenefitsSection() {
  return (
    <section className="lf-section">
      <div className="lf-container">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {CAPABILITY_METRICS.map((item, idx) => {
            const Icon = item.icon;
            return (
              <motion.div
                key={item.label}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ duration: 0.45, delay: idx * 0.08 }}
              >
                <LandingCard interactive className="h-full p-5">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F9EDF1] text-[#9E2049] ring-1 ring-[#E9B9C9]/70 dark:bg-[#2A1019] dark:text-[#E9B9C9] dark:ring-[#4A1C2D]">
                    <Icon className="h-5 w-5" />
                  </div>
                  <div className="mt-4 text-3xl font-extrabold tracking-tight text-[var(--lf-plum-text)]">
                    <AnimatedNumber target={item.value} suffix={item.suffix} />
                  </div>
                  <div className="mt-1 text-sm font-bold text-[var(--lf-plum-text)]">
                    {item.label}
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-[var(--lf-plum-muted)]">
                    {item.detail}
                  </p>
                </LandingCard>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
