import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Globe, GlobeLock, LayoutGrid, Mail, Star } from 'lucide-react';
import { calculateLeadScore, SCORING_MODES } from '../../utils/scoring';
import ScoreRing from '../dashboard/ScoreRing';
import { LandingBadge, LandingButton, LandingCard } from './ui';

const DEMO_SAMPLE = [
  {
    id: 'demo-1',
    company: 'CoolBreeze Air Conditioning',
    category: 'HVAC',
    city: 'Chennai',
    area: 'T. Nagar',
    phone: '+91 98401 23451',
    owner: 'Karthik Subramanian',
    email: 'karthik@coolbreezechennai.in',
    emailSource: 'Website',
    reviews: 184,
    rating: 4.8,
    is24x7: true,
    website: null,
  },
  {
    id: 'demo-2',
    company: 'MetroChill HVAC Solutions',
    category: 'HVAC',
    city: 'Bengaluru',
    area: 'Whitefield',
    phone: '+91 98455 78230',
    owner: 'Prashanth Gowda',
    email: 'projects@metrochillhvac.com',
    emailSource: 'Website',
    reviews: 164,
    rating: 4.6,
    is24x7: true,
    website: 'https://metrochillhvac.com',
  },
  {
    id: 'demo-3',
    company: 'PearlCare Dental & Implant',
    category: 'Dental Clinics',
    city: 'Chennai',
    area: 'Velachery',
    phone: '+91 98409 67321',
    owner: 'Dr. Divya Krishnan',
    email: 'appointments@pearlcarechennai.in',
    emailSource: 'Website',
    reviews: 193,
    rating: 4.7,
    is24x7: false,
    website: null,
  },
  {
    id: 'demo-4',
    company: 'Indiranagar Smile Studio',
    category: 'Dental Clinics',
    city: 'Bengaluru',
    area: 'Indiranagar',
    phone: '+91 99001 44510',
    owner: 'Dr. Ananya Rao',
    email: 'care@indiranagarsmilestudio.in',
    emailSource: 'Website',
    reviews: 265,
    rating: 4.9,
    is24x7: false,
    website: 'https://indiranagarsmilestudio.in',
  },
  {
    id: 'demo-5',
    company: 'Filter & Froth Roastery',
    category: 'Cafes',
    city: 'Coimbatore',
    area: 'Race Course',
    phone: '+91 97890 11245',
    owner: 'Vikramaditya R.',
    email: null,
    emailSource: 'Not Found',
    reviews: 289,
    rating: 4.8,
    is24x7: false,
    website: null,
  },
];

export default function ProductDemoSection() {
  const [category, setCategory] = useState('All');
  const [websiteFilter, setWebsiteFilter] = useState('all');
  const [onlyEmail, setOnlyEmail] = useState(false);
  const [mode, setMode] = useState(SCORING_MODES.WEB_DESIGNER);

  const visibleLeads = useMemo(() => {
    return DEMO_SAMPLE.filter((item) => {
      if (category !== 'All' && item.category !== category) return false;
      if (websiteFilter === 'no_website' && item.website !== null) return false;
      if (websiteFilter === 'has_website' && item.website === null) return false;
      if (onlyEmail && !item.email) return false;
      return true;
    })
      .map((item) => ({
        ...item,
        score: calculateLeadScore(item, mode),
      }))
      .sort((a, b) => b.score - a.score);
  }, [category, websiteFilter, onlyEmail, mode]);

  return (
    <section className="lf-section">
      <div className="lf-container">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.5 }}
          className="mx-auto max-w-2xl text-center"
        >
          <LandingBadge variant="blush">Interactive Product Demo</LandingBadge>
          <h2 className="lf-h2 mt-3">Test live scoring &amp; filtering right here</h2>
          <p className="lf-body mt-3">
            Toggle categories, website status, email availability, and scoring mode to see how Lead Finder prioritizes your prospects.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.55 }}
          className="mt-9"
        >
          <LandingCard variant="elevated" className="p-5 sm:p-6">
            {/* Interactive Filter Toolbar */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--lf-border-subtle)] pb-4">
              {/* Category Pills */}
              <div className="flex flex-wrap items-center gap-1.5">
                {['All', 'HVAC', 'Dental Clinics', 'Cafes'].map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    className={[
                      'rounded-xl px-3 py-1.5 text-xs font-semibold transition',
                      category === cat
                        ? 'bg-[#390D1C] text-white'
                        : 'border border-[var(--lf-border-subtle)] bg-[var(--lf-bg-tint)]/60 text-[var(--lf-plum-muted)] hover:text-[#9E2049] dark:hover:text-[#E9B9C9]',
                    ].join(' ')}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              {/* Website + Email + Mode */}
              <div className="flex flex-wrap items-center gap-2">
                <div className="inline-flex rounded-xl border border-[var(--lf-border-subtle)] bg-[var(--lf-bg-tint)] p-0.5">
                  {[
                    { id: 'all', label: 'All', icon: LayoutGrid },
                    { id: 'no_website', label: 'No Website', icon: GlobeLock },
                    { id: 'has_website', label: 'Has Website', icon: Globe },
                  ].map((opt) => {
                    const Icon = opt.icon;
                    const active = websiteFilter === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setWebsiteFilter(opt.id)}
                        className={[
                          'inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-semibold transition',
                          active
                            ? 'bg-[#9E2049] text-white'
                            : 'text-[var(--lf-plum-muted)] hover:text-[var(--lf-plum-text)]',
                        ].join(' ')}
                      >
                        <Icon className="h-3 w-3" />
                        <span>{opt.label}</span>
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={() => setOnlyEmail((prev) => !prev)}
                  className={[
                    'inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition',
                    onlyEmail
                      ? 'border-[#10B981]/40 bg-[#ECFDF5] text-[#047857] dark:bg-[#0E261E] dark:text-[#34D399]'
                      : 'border-[var(--lf-border-subtle)] bg-[var(--lf-bg-card)] text-[var(--lf-plum-muted)]',
                  ].join(' ')}
                >
                  <Mail className="h-3.5 w-3.5" />
                  <span>Has Email</span>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    setMode((prev) =>
                      prev === SCORING_MODES.WEB_DESIGNER
                        ? SCORING_MODES.AGENCY_SEO
                        : SCORING_MODES.WEB_DESIGNER
                    )
                  }
                  className="rounded-xl border border-[#E9B9C9] bg-[#F9EDF1] px-3 py-1.5 text-xs font-semibold text-[#9E2049] transition hover:bg-[#F4DDE5] dark:border-[#4A1C2D] dark:bg-[#2A1019] dark:text-[#E9B9C9]"
                >
                  Mode: {mode === SCORING_MODES.WEB_DESIGNER ? 'Web Designer' : 'Agency by SEO'}
                </button>
              </div>
            </div>

            {/* Live Scored Output */}
            <div className="mt-4 space-y-2.5">
              {visibleLeads.length === 0 ? (
                <div className="rounded-xl border border-dashed border-[var(--lf-border-subtle)] py-10 text-center text-xs text-[var(--lf-plum-muted)]">
                  No demo leads match those filters - try clearing Website or Has Email filters.
                </div>
              ) : (
                visibleLeads.map((lead) => (
                  <div
                    key={lead.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--lf-border-subtle)] bg-[var(--lf-bg-page)] px-4 py-3 transition hover:border-[#E9B9C9]"
                  >
                    <div className="flex items-center gap-3">
                      <ScoreRing score={lead.score} />
                      <div>
                        <div className="text-sm font-bold text-[var(--lf-plum-text)]">
                          {lead.company}
                        </div>
                        <div className="text-xs text-[var(--lf-plum-muted)]">
                          {lead.category} • {lead.area}, {lead.city}
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="inline-flex items-center gap-1 rounded-md bg-[#FDF6EC] px-2 py-0.5 font-semibold tabular-nums text-[#321A25] ring-1 ring-[#C89B6D]/30 dark:bg-[#2B1F16] dark:text-[#f5f3f7]">
                        <Star className="h-3 w-3 fill-[#C89B6D] text-[#C89B6D]" />
                        {lead.rating.toFixed(1)} ({lead.reviews})
                      </span>

                      {lead.email ? (
                        <span className="rounded-lg bg-[#ECFDF5] px-2.5 py-1 text-[11px] font-semibold text-[#047857] dark:bg-[#0E261E] dark:text-[#34D399]">
                          {lead.email}
                        </span>
                      ) : (
                        <span className="rounded-lg bg-[var(--lf-bg-tint)] px-2.5 py-1 text-[11px] italic text-[var(--lf-plum-muted)]">
                          Email not found
                        </span>
                      )}

                      {lead.website ? (
                        <span className="rounded-full border border-[var(--lf-border-subtle)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--lf-plum-muted)]">
                          Has Website
                        </span>
                      ) : (
                        <span className="rounded-full bg-[#F9EDF1] px-2.5 py-0.5 text-[11px] font-semibold text-[#9E2049] ring-1 ring-[#E9B9C9] dark:bg-[#3A1422] dark:text-[#E9B9C9] dark:ring-[#6E263D]">
                          No Website
                        </span>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--lf-border-subtle)] pt-4">
              <span className="text-xs text-[var(--lf-plum-muted)]">
                Showing <strong className="text-[var(--lf-plum-text)]">{visibleLeads.length}</strong>{' '}
                live-scored sample leads
              </span>
              <LandingButton to="/dashboard" variant="primary" size="sm">
                <span>Open Full Dashboard</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </LandingButton>
            </div>
          </LandingCard>
        </motion.div>
      </div>
    </section>
  );
}
