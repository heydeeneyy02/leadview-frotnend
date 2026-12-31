import { motion } from 'framer-motion';
import { Briefcase, Building2, Laptop, TrendingUp } from 'lucide-react';
import { LandingBadge, LandingCard } from './ui';

const USE_CASES = [
  {
    title: 'Marketing Agencies',
    description:
      'Use Agency by SEO Mode to surface established local businesses with high reviews that need local SEO, CRO, or website redesigns.',
    tag: 'Agency by SEO Mode',
    icon: Building2,
  },
  {
    title: 'Freelancers',
    description:
      'Use Web Designer Mode to spot top-rated businesses with No Website (90+ HOT score) and pitch high-converting landing pages.',
    tag: 'Web Designer Mode',
    icon: Laptop,
  },
  {
    title: 'Sales Teams',
    description:
      'Filter email-ready leads with one click, track New Lead / Contacted / Follow Up status, and export clean CSVs for your CRM.',
    tag: 'Has Email + CSV',
    icon: TrendingUp,
  },
  {
    title: 'Business Development Professionals',
    description:
      'Build city-by-city prospect lists, log outreach notes in the detail drawer, and revisit past discovery runs anytime.',
    tag: 'Saved Lists + Notes',
    icon: Briefcase,
  },
];

export default function UseCasesSection() {
  return (
    <section className="lf-section border-t border-[var(--lf-border-subtle)] bg-[var(--lf-bg-tint)]/45">
      <div className="lf-container">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.5 }}
          className="mx-auto max-w-2xl text-center"
        >
          <LandingBadge variant="blush">Use Cases</LandingBadge>
          <h2 className="lf-h2 mt-3">Designed for teams that prospect locally</h2>
          <p className="lf-body mt-3">
            Switch scoring priorities to match your exact service offering and outreach workflow.
          </p>
        </motion.div>

        <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2">
          {USE_CASES.map((item, idx) => {
            const Icon = item.icon;
            return (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.45, delay: idx * 0.08 }}
              >
                <LandingCard interactive className="flex h-full items-start gap-4 p-6">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#F9EDF1] text-[#9E2049] ring-1 ring-[#E9B9C9]/70 dark:bg-[#2A1019] dark:text-[#E9B9C9] dark:ring-[#4A1C2D]">
                    <Icon className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="lf-h3 text-base">{item.title}</h3>
                      <span className="rounded-full bg-[#F9EDF1] px-2.5 py-0.5 text-[10px] font-bold text-[#9E2049] dark:bg-[#2A1019] dark:text-[#E9B9C9]">
                        {item.tag}
                      </span>
                    </div>
                    <p className="mt-2 text-xs leading-relaxed text-[var(--lf-plum-muted)]">
                      {item.description}
                    </p>
                  </div>
                </LandingCard>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
