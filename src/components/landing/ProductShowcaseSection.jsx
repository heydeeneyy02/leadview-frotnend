import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Filter,
  GlobeLock,
  Layers,
  MailCheck,
  MapPin,
  Search,
  SlidersHorizontal,
  Star,
} from 'lucide-react';
import { LandingBadge, LandingCard } from './ui';
import ScoreRing from '../dashboard/ScoreRing';

const SHOWCASE_HIGHLIGHTS = [
  {
    id: 'config',
    label: 'Search Configuration',
    desc: 'Combine category, city tags, rating, reviews, and website filters in one bar.',
    icon: Search,
  },
  {
    id: 'categories',
    label: 'Business Categories',
    desc: 'Target HVAC, Plumbers, Electricians, Roofing, Salons, Dental Clinics, and Cafes.',
    icon: Layers,
  },
  {
    id: 'cities',
    label: 'City Selection',
    desc: 'Multi-city tag input with instant chip removal and local suggestions.',
    icon: MapPin,
  },
  {
    id: 'rating',
    label: 'Minimum Rating',
    desc: 'Filter out low-rated listings with 3.5+ to 4.5+ star thresholds.',
    icon: Star,
  },
  {
    id: 'website',
    label: 'Website Filters',
    desc: 'Isolate No Website opportunities or Has Website SEO retainer prospects.',
    icon: GlobeLock,
  },
  {
    id: 'reviews',
    label: 'Reviews Range',
    desc: 'Dual-range slider (0–300+) to pinpoint established local businesses.',
    icon: SlidersHorizontal,
  },
  {
    id: 'results',
    label: 'Search Results',
    desc: 'Scored, deduplicated table with in-place status, owner, and notes drawer.',
    icon: Filter,
  },
  {
    id: 'email',
    label: 'Email Discovery',
    desc: 'Automatic 3-tier email extraction with verified source tracking.',
    icon: MailCheck,
  },
];

export default function ProductShowcaseSection() {
  const [activeId, setActiveId] = useState('config');
  const activeItem = SHOWCASE_HIGHLIGHTS.find((h) => h.id === activeId) || SHOWCASE_HIGHLIGHTS[0];

  return (
    <section className="lf-section border-t border-[var(--lf-border-subtle)] bg-[var(--lf-bg-tint)]/55">
      <div className="lf-container">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.5 }}
          className="mx-auto max-w-2xl text-center"
        >
          <LandingBadge variant="blush">Product Showcase</LandingBadge>
          <h2 className="lf-h2 mt-3">
            Everything you need to qualify local leads in one workspace
          </h2>
          <p className="lf-body mt-3">
            Explore how Lead Finder turns raw local business searches into scored, email-enriched outreach lists.
          </p>
        </motion.div>

        {/* Highlight Selector Pills */}
        <div className="mt-8 flex flex-wrap justify-center gap-2">
          {SHOWCASE_HIGHLIGHTS.map((item) => {
            const Icon = item.icon;
            const active = item.id === activeId;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveId(item.id)}
                className={[
                  'inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-all',
                  active
                    ? 'border-[#9E2049] bg-[#9E2049] text-white shadow-sm'
                    : 'border-[var(--lf-border-subtle)] bg-[var(--lf-bg-card)] text-[var(--lf-plum-muted)] hover:border-[#E9B9C9] hover:text-[#9E2049] dark:hover:text-[#E9B9C9]',
                ].join(' ')}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        {/* Premium Browser Mockup */}
        <motion.div
          initial={{ opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.6 }}
          className="mt-8"
        >
          <LandingCard variant="elevated" className="overflow-hidden p-0">
            {/* Browser Top Bar */}
            <div className="flex items-center justify-between border-b border-[var(--lf-border-subtle)] bg-[var(--lf-bg-tint)] px-4 py-3">
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-[#E9B9C9]" />
                <span className="h-2.5 w-2.5 rounded-full bg-[#9E2049]/50" />
                <span className="h-2.5 w-2.5 rounded-full bg-[#390D1C]" />
              </div>
              <div className="rounded-lg border border-[var(--lf-border-subtle)] bg-[var(--lf-bg-card)] px-4 py-1 text-[11px] font-medium text-[var(--lf-plum-muted)]">
                app.leadfinder.tool/dashboard
              </div>
              <span className="hidden text-[11px] font-semibold text-[#9E2049] dark:text-[#E9B9C9] sm:inline">
                {activeItem.label}
              </span>
            </div>

            {/* Browser Interior */}
            <div className="grid grid-cols-1 lg:grid-cols-12">
              {/* Mini Burgundy Sidebar */}
              <div className="hidden flex-col justify-between bg-[#390D1C] p-4 text-white lg:col-span-2 lg:flex">
                <div className="space-y-1.5 text-xs">
                  <div className="mb-3 font-bold text-[#F9EDF1]">LeadFinder</div>
                  {['Dashboard', 'Leads', 'Search', 'Saved Lists', 'CSV Exports', 'History', 'Settings'].map(
                    (nav, i) => (
                      <div
                        key={nav}
                        className={[
                          'rounded-lg px-2.5 py-1.5 font-medium',
                          i === 0 ? 'bg-[#9E2049] text-white' : 'text-white/65',
                        ].join(' ')}
                      >
                        {nav}
                      </div>
                    )
                  )}
                </div>
                <div className="rounded-xl border border-white/10 bg-white/5 p-2.5 text-[10px]">
                  <div className="text-white/75">Monthly Credits</div>
                  <div className="mt-0.5 font-bold text-[#E9B9C9]">380 / 500</div>
                </div>
              </div>

              {/* Main Canvas Mockup */}
              <div className="space-y-4 bg-[var(--lf-bg-page)] p-4 sm:p-6 lg:col-span-10">
                {/* Active Feature Callout Banner */}
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#E9B9C9] bg-[#F9EDF1] px-4 py-2.5 text-xs dark:border-[#4A1C2D] dark:bg-[#220B13]">
                  <div className="flex items-center gap-2 font-semibold text-[#390D1C] dark:text-[#F9EDF1]">
                    <activeItem.icon className="h-4 w-4 text-[#9E2049] dark:text-[#E9B9C9]" />
                    <span>{activeItem.label}:</span>
                    <span className="font-normal text-[var(--lf-plum-muted)]">{activeItem.desc}</span>
                  </div>
                </div>

                {/* Search Configuration Mockup */}
                <div
                  className={[
                    'rounded-2xl border p-4 transition-all',
                    ['config', 'categories', 'cities', 'rating', 'website', 'reviews'].includes(activeId)
                      ? 'border-[#9E2049] bg-[var(--lf-bg-card)] ring-2 ring-[#9E2049]/15'
                      : 'border-[var(--lf-border-subtle)] bg-[var(--lf-bg-card)]',
                  ].join(' ')}
                >
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <div className="rounded-xl border border-[var(--lf-border-subtle)] bg-[var(--lf-bg-tint)]/45 px-3 py-2">
                      <div className="text-[10px] font-semibold uppercase text-[var(--lf-plum-muted)]">
                        Business Type
                      </div>
                      <div className="mt-0.5 text-xs font-bold text-[var(--lf-plum-text)]">
                        HVAC • Dental • Cafes
                      </div>
                    </div>
                    <div className="rounded-xl border border-[var(--lf-border-subtle)] bg-[var(--lf-bg-tint)]/45 px-3 py-2">
                      <div className="text-[10px] font-semibold uppercase text-[var(--lf-plum-muted)]">
                        City Selection
                      </div>
                      <div className="mt-0.5 flex flex-wrap gap-1">
                        <span className="rounded bg-[#F9EDF1] px-1.5 py-0.5 text-[10px] font-semibold text-[#9E2049] dark:bg-[#2A1019] dark:text-[#E9B9C9]">
                          Chennai ×
                        </span>
                        <span className="rounded bg-[#F9EDF1] px-1.5 py-0.5 text-[10px] font-semibold text-[#9E2049] dark:bg-[#2A1019] dark:text-[#E9B9C9]">
                          Bengaluru ×
                        </span>
                      </div>
                    </div>
                    <div className="rounded-xl border border-[var(--lf-border-subtle)] bg-[var(--lf-bg-tint)]/45 px-3 py-2">
                      <div className="text-[10px] font-semibold uppercase text-[var(--lf-plum-muted)]">
                        Min Rating &amp; Reviews
                      </div>
                      <div className="mt-0.5 text-xs font-bold text-[var(--lf-plum-text)]">
                        4.3+★ • 50 — 300 reviews
                      </div>
                    </div>
                  </div>
                </div>

                {/* Results & Email Discovery Mockup */}
                <div
                  className={[
                    'rounded-2xl border p-4 transition-all',
                    ['results', 'email'].includes(activeId)
                      ? 'border-[#9E2049] bg-[var(--lf-bg-card)] ring-2 ring-[#9E2049]/15'
                      : 'border-[var(--lf-border-subtle)] bg-[var(--lf-bg-card)]',
                  ].join(' ')}
                >
                  <div className="space-y-2.5">
                    {[
                      {
                        company: 'CoolBreeze Air Conditioning',
                        meta: 'HVAC • T. Nagar, Chennai',
                        email: 'karthik@coolbreezechennai.in',
                        source: 'Website',
                        score: 96,
                      },
                      {
                        company: 'PearlCare Dental & Implant',
                        meta: 'Dental Clinics • Velachery, Chennai',
                        email: 'appointments@pearlcarechennai.in',
                        source: 'Website',
                        score: 90,
                      },
                    ].map((row) => (
                      <div
                        key={row.company}
                        className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--lf-border-subtle)] px-3.5 py-2.5"
                      >
                        <div className="flex items-center gap-3">
                          <ScoreRing score={row.score} />
                          <div>
                            <div className="text-xs font-bold text-[var(--lf-plum-text)]">
                              {row.company}
                            </div>
                            <div className="text-[11px] text-[var(--lf-plum-muted)]">
                              {row.meta}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 text-xs">
                          <span className="inline-flex items-center gap-1 rounded-lg bg-[#ECFDF5] px-2.5 py-1 text-[11px] font-semibold text-[#047857] dark:bg-[#0E261E] dark:text-[#34D399]">
                            <MailCheck className="h-3 w-3" />
                            {row.email}
                          </span>
                          <span className="rounded-full border border-[var(--lf-border-subtle)] px-2 py-0.5 text-[10px] font-semibold text-[var(--lf-plum-muted)]">
                            {row.source}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </LandingCard>
        </motion.div>
      </div>
    </section>
  );
}
