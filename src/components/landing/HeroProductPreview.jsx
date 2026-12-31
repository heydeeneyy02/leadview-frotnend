import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  CheckCircle2,
  Download,
  GlobeLock,
  Mail,
  Radio,
  Search,
  Star,
  Stethoscope,
  Wind,
  Wrench,
} from 'lucide-react';
import ScoreRing from '../dashboard/ScoreRing';
import { LandingCard } from './ui';

const PREVIEW_MODES = {
  web_designer: {
    label: 'Web Designer Mode',
    rows: [
      {
        id: 'p-1',
        company: 'CoolBreeze Air Conditioning',
        category: 'HVAC',
        city: 'Chennai',
        score: 96,
        reviews: 184,
        rating: 4.8,
        email: 'karthik@coolbreezechennai.in',
        website: null,
        status: 'New Lead',
        icon: Wind,
      },
      {
        id: 'p-2',
        company: 'Kaveri Rapid Plumbing',
        category: 'Plumbers',
        city: 'Coimbatore',
        score: 92,
        reviews: 142,
        rating: 4.7,
        email: 'contact@kaveriplumbing.in',
        website: null,
        status: 'New Lead',
        icon: Wrench,
      },
      {
        id: 'p-3',
        company: 'Indiranagar Smile Studio',
        category: 'Dental Clinics',
        city: 'Bengaluru',
        score: 76,
        reviews: 265,
        rating: 4.9,
        email: 'care@indiranagarsmilestudio.in',
        website: 'indiranagarsmilestudio.in',
        status: 'Contacted',
        icon: Stethoscope,
      },
    ],
  },
  agency_seo: {
    label: 'Agency by SEO Mode',
    rows: [
      {
        id: 'p-3',
        company: 'Indiranagar Smile Studio',
        category: 'Dental Clinics',
        city: 'Bengaluru',
        score: 94,
        reviews: 265,
        rating: 4.9,
        email: 'care@indiranagarsmilestudio.in',
        website: 'indiranagarsmilestudio.in',
        status: 'Contacted',
        icon: Stethoscope,
      },
      {
        id: 'p-1',
        company: 'CoolBreeze Air Conditioning',
        category: 'HVAC',
        city: 'Chennai',
        score: 74,
        reviews: 184,
        rating: 4.8,
        email: 'karthik@coolbreezechennai.in',
        website: null,
        status: 'New Lead',
        icon: Wind,
      },
      {
        id: 'p-2',
        company: 'Kaveri Rapid Plumbing',
        category: 'Plumbers',
        city: 'Coimbatore',
        score: 70,
        reviews: 142,
        rating: 4.7,
        email: 'contact@kaveriplumbing.in',
        website: null,
        status: 'New Lead',
        icon: Wrench,
      },
    ],
  },
};

export default function HeroProductPreview() {
  const [activeMode, setActiveMode] = useState('web_designer');
  const current = PREVIEW_MODES[activeMode];

  return (
    <LandingCard
      variant="elevated"
      className="relative overflow-hidden border-[var(--lf-border-subtle)] p-3 sm:p-4"
    >
      {/* Top Window Chrome + Interactive Mode Switch */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-[var(--lf-border-subtle)] pb-3">
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5" aria-hidden="true">
            <span className="h-2.5 w-2.5 rounded-full bg-[#E9B9C9]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#9E2049]/55" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#390D1C]" />
          </div>
          <span className="ml-1.5 text-[11px] font-semibold text-[var(--lf-plum-muted)]">
            LeadFinder Dashboard • Live Preview
          </span>
        </div>

        {/* Mode Switcher */}
        <div className="inline-flex rounded-xl border border-[var(--lf-border-subtle)] bg-[var(--lf-bg-tint)] p-0.5">
          {Object.entries(PREVIEW_MODES).map(([key, mode]) => {
            const isActive = activeMode === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setActiveMode(key)}
                className={[
                  'relative rounded-lg px-2.5 py-1 text-[11px] font-semibold transition-colors',
                  isActive
                    ? 'bg-[#9E2049] text-white shadow-xs'
                    : 'text-[var(--lf-plum-muted)] hover:text-[var(--lf-plum-text)]',
                ].join(' ')}
              >
                {mode.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Mini Search Config & Live Scan Strip */}
      <div className="mb-3 rounded-xl border border-[var(--lf-border-subtle)] bg-[var(--lf-bg-tint)]/75 p-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
            <span className="inline-flex items-center gap-1 rounded-lg bg-[var(--lf-bg-card)] px-2.5 py-1 font-semibold text-[var(--lf-plum-text)] ring-1 ring-[var(--lf-border-subtle)]">
              <Search className="h-3 w-3 text-[#9E2049]" />
              HVAC &amp; Plumbers
            </span>
            <span className="rounded-lg bg-[var(--lf-bg-card)] px-2.5 py-1 font-semibold text-[#9E2049] ring-1 ring-[#E9B9C9] dark:text-[#E9B9C9] dark:ring-[#4A1C2D]">
              Chennai, Bengaluru
            </span>
            <span className="inline-flex items-center gap-1 rounded-lg bg-[var(--lf-bg-card)] px-2 py-1 font-semibold text-[var(--lf-plum-text)] ring-1 ring-[var(--lf-border-subtle)]">
              <GlobeLock className="h-3 w-3 text-[#9E2049]" />
              No Website
            </span>
          </div>

          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#10B981]/30 bg-[#ECFDF5] px-2.5 py-0.5 text-[10px] font-semibold text-[#047857] dark:bg-[#0E261E] dark:text-[#34D399]">
            <Radio className="h-2.5 w-2.5 animate-pulse text-[#10B981]" />
            Live Search • 100%
          </span>
        </div>

        {/* Mini KPI & Progress */}
        <div className="mt-2.5 flex items-center justify-between gap-3 text-[11px]">
          <div className="flex items-center gap-4 tabular-nums">
            <span>
              <strong className="text-[var(--lf-plum-text)]">22</strong>{' '}
              <span className="text-[var(--lf-plum-muted)]">Checked</span>
            </span>
            <span>
              <strong className="text-[#9E2049] dark:text-[#E9B9C9]">14</strong>{' '}
              <span className="text-[var(--lf-plum-muted)]">Matches</span>
            </span>
            <span className="inline-flex items-center gap-1 text-[#047857] dark:text-[#34D399]">
              <CheckCircle2 className="h-3 w-3" />
              <strong>11</strong> Emails Found
            </span>
          </div>

          <div className="hidden h-1.5 w-28 overflow-hidden rounded-full bg-[#E9B9C9]/50 sm:block dark:bg-[#322d3d]">
            <div className="animate-rose-shimmer h-full w-full rounded-full bg-gradient-to-r from-[#C44569] via-[#9E2049] to-[#390D1C]" />
          </div>
        </div>
      </div>

      {/* Scored Leads Preview Table */}
      <div className="divide-y divide-[var(--lf-border-subtle)] rounded-xl border border-[var(--lf-border-subtle)] bg-[var(--lf-bg-card)]">
        {current.rows.map((row, idx) => {
          const Icon = row.icon;
          return (
            <motion.div
              key={`${activeMode}-${row.id}`}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25, delay: idx * 0.05 }}
              className="flex items-center justify-between gap-3 px-3 py-2.5 transition-colors hover:bg-[var(--lf-bg-tint)]/60"
            >
              <div className="flex min-w-0 items-center gap-3">
                <ScoreRing score={row.score} />
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#F9EDF1] text-[#9E2049] ring-1 ring-[#E9B9C9]/70 dark:bg-[#2A1019] dark:text-[#E9B9C9] dark:ring-[#4A1C2D]">
                  <Icon className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <div className="truncate text-xs font-bold text-[var(--lf-plum-text)]">
                    {row.company}
                  </div>
                  <div className="flex items-center gap-2 text-[10px] text-[var(--lf-plum-muted)]">
                    <span>
                      {row.category} • {row.city}
                    </span>
                    <span className="hidden items-center gap-0.5 text-[#047857] dark:text-[#34D399] sm:inline-flex">
                      <Mail className="h-2.5 w-2.5" />
                      {row.email}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                <span className="hidden items-center gap-0.5 rounded-md bg-[#FDF6EC] px-1.5 py-0.5 text-[10px] font-semibold tabular-nums text-[#321A25] ring-1 ring-[#C89B6D]/30 sm:inline-flex dark:bg-[#2B1F16] dark:text-[#f5f3f7]">
                  <Star className="h-2.5 w-2.5 fill-[#C89B6D] text-[#C89B6D]" />
                  {row.rating.toFixed(1)}
                </span>

                {row.website ? (
                  <span className="hidden rounded-full border border-[var(--lf-border-subtle)] px-2 py-0.5 text-[10px] font-medium text-[var(--lf-plum-muted)] md:inline-flex">
                    Has Website
                  </span>
                ) : (
                  <span className="rounded-full bg-[#F9EDF1] px-2 py-0.5 text-[10px] font-semibold text-[#9E2049] ring-1 ring-[#E9B9C9] dark:bg-[#3A1422] dark:text-[#E9B9C9] dark:ring-[#6E263D]">
                    No Website
                  </span>
                )}
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Bottom Preview Footer */}
      <div className="mt-2.5 flex items-center justify-between px-1 text-[11px] text-[var(--lf-plum-muted)]">
        <span>Sorted by opportunity score</span>
        <span className="inline-flex items-center gap-1 font-semibold text-[#9E2049] dark:text-[#E9B9C9]">
          <Download className="h-3 w-3" />
          1-Click CSV Ready
        </span>
      </div>
    </LandingCard>
  );
}
