import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown } from 'lucide-react';
import { LandingBadge } from './ui';

const FAQS = [
  {
    q: 'How does Lead Finder discover local businesses?',
    a: 'Lead Finder supports both a free local mock mode for testing and the official Google Places API (New) Text Search endpoint. Every matched business is deduplicated by its Google Place ID and saved to MySQL.',
  },
  {
    q: 'How does the automatic Email Discovery pipeline work?',
    a: 'During every search run, Lead Finder automatically checks each business website (/contact, /contact-us, /about, and homepage) for public business emails. If configured, it also checks Hunter.io or Apollo.io, and otherwise leaves the field ready for manual entry without ever guessing fake emails.',
  },
  {
    q: 'What is the difference between Web Designer Mode and Agency by SEO Mode?',
    a: 'Web Designer Mode awards a large score bonus to high-rated businesses that have no website, making them HOT 85+ leads. Agency by SEO Mode rewards businesses that already have a website and strong review volume.',
  },
  {
    q: 'Are my edits and outreach notes preserved across searches?',
    a: 'Yes. When a repeat search finds an existing business, Lead Finder updates its rating, review count, and score without overwriting your custom Status, Owner, Email, or Notes.',
  },
  {
    q: 'What is included in the CSV export?',
    a: 'Every CSV download streams UTF-8 rows matching your active filters (including Has Email and Website Filter) with Score, Company, Category, City, Area, Owner, Phone, Email, Email Source, Reviews, Rating, 24/7, Website, Status, and Notes.',
  },
];

export default function FaqSection() {
  const [openIndex, setOpenIndex] = useState(0);

  return (
    <section id="faq" className="lf-section">
      <div className="lf-container">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.5 }}
          className="mx-auto max-w-2xl text-center"
        >
          <LandingBadge variant="blush">FAQ</LandingBadge>
          <h2 className="lf-h2 mt-3">Frequently asked questions</h2>
          <p className="lf-body mt-3">
            Clear answers on discovery, email verification, scoring, and exports.
          </p>
        </motion.div>

        <div className="mx-auto mt-10 max-w-3xl space-y-3">
          {FAQS.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div
                key={item.q}
                className="overflow-hidden rounded-2xl border border-[var(--lf-border-subtle)] bg-[var(--lf-bg-card)] shadow-[var(--lf-shadow-card)] transition-colors"
              >
                <button
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? -1 : idx)}
                  aria-expanded={isOpen}
                  className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left transition-colors hover:bg-[var(--lf-bg-tint)]/45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#9E2049]/35"
                >
                  <span className="text-sm font-bold text-[var(--lf-plum-text)]">
                    {item.q}
                  </span>
                  <ChevronDown
                    className={[
                      'h-4 w-4 shrink-0 text-[#9E2049] transition-transform duration-200 dark:text-[#E9B9C9]',
                      isOpen ? 'rotate-180' : '',
                    ].join(' ')}
                  />
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.22, ease: 'easeInOut' }}
                      className="overflow-hidden"
                    >
                      <div className="border-t border-[var(--lf-border-subtle)] px-5 py-4 text-xs leading-relaxed text-[var(--lf-plum-muted)]">
                        {item.a}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
