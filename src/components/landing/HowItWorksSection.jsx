import { motion } from 'framer-motion';
import { Compass, Download, Search, SlidersHorizontal } from 'lucide-react';
import { LandingBadge, LandingCard } from './ui';

const STEPS = [
  {
    step: '01',
    title: 'Search',
    description: 'Select business category and location.',
    detail: 'Choose categories like HVAC, Dental Clinics, or Cafes across your target cities.',
    icon: Search,
  },
  {
    step: '02',
    title: 'Discover',
    description: 'Find relevant businesses.',
    detail: 'Run live discovery with automatic 0–100 scoring and 3-tier public email extraction.',
    icon: Compass,
  },
  {
    step: '03',
    title: 'Filter',
    description: 'Refine search results.',
    detail: 'Isolate No Website, Has Email, minimum star rating, and review volume thresholds.',
    icon: SlidersHorizontal,
  },
  {
    step: '04',
    title: 'Export',
    description: 'Download available leads.',
    detail: 'Save segments to lists or export clean UTF-8 CSVs with verified contact details.',
    icon: Download,
  },
];

export default function HowItWorksSection() {
  return (
    <section id="how-it-works" className="lf-section">
      <div className="lf-container">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.5 }}
          className="mx-auto max-w-2xl text-center"
        >
          <LandingBadge variant="blush">How It Works</LandingBadge>
          <h2 className="lf-h2 mt-3">Four steps from query to outreach</h2>
          <p className="lf-body mt-3">
            A streamlined workflow designed to eliminate manual spreadsheet hunting.
          </p>
        </motion.div>

        <div className="relative mt-10 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((item, idx) => {
            const Icon = item.icon;
            return (
              <motion.div
                key={item.step}
                initial={{ opacity: 0, y: 22 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.48, delay: idx * 0.09 }}
              >
                <LandingCard interactive className="relative flex h-full flex-col p-6">
                  <div className="flex items-center justify-between">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#390D1C] text-[#E9B9C9] shadow-sm">
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="text-xs font-extrabold tracking-widest text-[#9E2049] dark:text-[#E9B9C9]">
                      STEP {item.step}
                    </span>
                  </div>

                  <h3 className="lf-h3 mt-5">{item.title}</h3>
                  <p className="mt-1 text-xs font-semibold text-[#9E2049] dark:text-[#E9B9C9]">
                    {item.description}
                  </p>
                  <p className="mt-2 text-xs leading-relaxed text-[var(--lf-plum-muted)]">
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
