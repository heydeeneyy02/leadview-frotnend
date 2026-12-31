import { motion } from 'framer-motion';
import {
  Bookmark,
  Compass,
  Download,
  Gauge,
  History,
  MailCheck,
  Search,
  SlidersHorizontal,
} from 'lucide-react';
import { LandingBadge, LandingCard } from './ui';

const FEATURES = [
  {
    title: 'Smart Business Search',
    description:
      'Discover local businesses by category and city using Google Places API (New) or free local mock mode.',
    icon: Search,
  },
  {
    title: 'Advanced Filters',
    description:
      'Narrow results by Business Type, multi-city tags, Minimum Rating, Reviews Range, Website status, and Has Email.',
    icon: SlidersHorizontal,
  },
  {
    title: 'Lead Discovery',
    description:
      'Automatic deduplication by Google Place ID preserves your outreach notes and statuses across repeat runs.',
    icon: Compass,
  },
  {
    title: 'Lead Scoring',
    description:
      'Dynamic 0–100 scoring with Web Designer Mode (No Website = HOT) and Agency by SEO Mode (Has Website = Bonus).',
    icon: Gauge,
  },
  {
    title: 'Email Discovery',
    description:
      'Automatic 3-tier pipeline crawls business websites (/contact, /about), queries Hunter/Apollo if configured, or keeps manual edit ready.',
    icon: MailCheck,
  },
  {
    title: 'CSV Export',
    description:
      'Stream clean UTF-8 CSV files with Score, Email, Email Source, Owner, Phone, Rating, and Notes.',
    icon: Download,
  },
  {
    title: 'Saved Leads',
    description:
      'Organize prospects into custom Saved Lists and update Owner, Email, Status, and Notes in the slide-over drawer.',
    icon: Bookmark,
  },
  {
    title: 'Search History',
    description:
      'Every discovery run is logged with match counts and timestamps so you can restore exact filters in one click.',
    icon: History,
  },
];

export default function FeaturesSection() {
  return (
    <section
      id="features"
      className="lf-section border-t border-[var(--lf-border-subtle)] bg-[var(--lf-bg-tint)]/45"
    >
      <div className="lf-container">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.5 }}
          className="mx-auto max-w-2xl text-center"
        >
          <LandingBadge variant="blush">Features</LandingBadge>
          <h2 className="lf-h2 mt-3">
            Built for high-intent local outreach
          </h2>
          <p className="lf-body mt-3">
            Every tool inside Lead Finder is engineered to take you from raw local search to ready-to-contact prospects.
          </p>
        </motion.div>

        <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map((feat, idx) => {
            const Icon = feat.icon;
            return (
              <motion.div
                key={feat.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.45, delay: idx * 0.05 }}
              >
                <LandingCard interactive className="flex h-full flex-col p-5">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F9EDF1] text-[#9E2049] ring-1 ring-[#E9B9C9]/70 dark:bg-[#2A1019] dark:text-[#E9B9C9] dark:ring-[#4A1C2D]">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="lf-h3 mt-4 text-base">{feat.title}</h3>
                  <p className="mt-2 text-xs leading-relaxed text-[var(--lf-plum-muted)]">
                    {feat.description}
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
