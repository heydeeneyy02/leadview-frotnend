import { motion } from 'framer-motion';
import { ArrowRight, Check, Layers, Zap } from 'lucide-react';
import { LandingBadge, LandingButton, LandingCard } from './ui';

const PLANS = [
  {
    name: 'Pro Plan',
    badge: 'Active Workspace Plan',
    creditLabel: '500 monthly credits',
    description:
      'Built into your Lead Finder workspace with full discovery, scoring, email extraction, and CSV exports.',
    features: [
      '500 monthly search credits included',
      'Google Places API (New) & local mock mode',
      'Automatic 3-tier Email Discovery pipeline',
      'Web Designer & Agency by SEO scoring modes',
      'Saved Lists, Search History & UTF-8 CSV Exports',
    ],
    ctaLabel: 'Open Workspace',
    variant: 'default',
    highlighted: false,
  },
  {
    name: 'Agency Unlimited',
    badge: 'Available Upgrade in Settings',
    creditLabel: 'High-volume discovery',
    description:
      'Designed for teams scaling multi-city outreach campaigns directly from the Settings & Billing panel.',
    features: [
      'Everything included in Pro Plan',
      'Expanded monthly search credit capacity',
      'Pluggable Hunter.io & Apollo.io enrichment support',
      'Unlimited Saved Lists & CSV export logs',
      'Priority workspace configuration in Settings',
    ],
    ctaLabel: 'View Upgrade in Settings',
    variant: 'burgundy',
    highlighted: true,
    to: '/settings',
  },
];

export default function PricingSection() {
  return (
    <section
      id="pricing"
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
          <LandingBadge variant="blush">Plans &amp; Credits</LandingBadge>
          <h2 className="lf-h2 mt-3">Simple credit-based workspace plans</h2>
          <p className="lf-body mt-3">
            Start immediately with 500 monthly credits included in your Pro Plan workspace, with an upgrade path in Settings.
          </p>
        </motion.div>

        <div className="mx-auto mt-10 grid max-w-4xl grid-cols-1 gap-6 md:grid-cols-2">
          {PLANS.map((plan, idx) => (
            <motion.div
              key={plan.name}
              initial={{ opacity: 0, y: 22 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.48, delay: idx * 0.1 }}
            >
              <LandingCard
                variant={plan.highlighted ? 'burgundy' : 'elevated'}
                className="flex h-full flex-col justify-between p-6 sm:p-7"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={[
                        'inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-semibold',
                        plan.highlighted
                          ? 'bg-white/10 text-[#E9B9C9]'
                          : 'bg-[#F9EDF1] text-[#9E2049] dark:bg-[#2A1019] dark:text-[#E9B9C9]',
                      ].join(' ')}
                    >
                      {plan.highlighted ? (
                        <Layers className="h-3 w-3" />
                      ) : (
                        <Zap className="h-3 w-3 fill-current" />
                      )}
                      {plan.badge}
                    </span>
                  </div>

                  <h3
                    className={[
                      'mt-4 text-xl font-extrabold',
                      plan.highlighted ? 'text-white' : 'text-[var(--lf-plum-text)]',
                    ].join(' ')}
                  >
                    {plan.name}
                  </h3>

                  <div
                    className={[
                      'mt-2 text-2xl font-extrabold tracking-tight',
                      plan.highlighted
                        ? 'text-[#E9B9C9]'
                        : 'text-[#9E2049] dark:text-[#E9B9C9]',
                    ].join(' ')}
                  >
                    {plan.creditLabel}
                  </div>

                  <p
                    className={[
                      'mt-2 text-xs leading-relaxed',
                      plan.highlighted ? 'text-white/75' : 'text-[var(--lf-plum-muted)]',
                    ].join(' ')}
                  >
                    {plan.description}
                  </p>

                  <ul className="mt-6 space-y-2.5">
                    {plan.features.map((feat) => (
                      <li key={feat} className="flex items-start gap-2.5 text-xs">
                        <Check
                          className={[
                            'mt-0.5 h-3.5 w-3.5 shrink-0',
                            plan.highlighted ? 'text-[#E9B9C9]' : 'text-[#9E2049] dark:text-[#E9B9C9]',
                          ].join(' ')}
                        />
                        <span className={plan.highlighted ? 'text-white/90' : 'text-[var(--lf-plum-text)]'}>
                          {feat}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-7 pt-4">
                  <LandingButton
                    to={plan.to || '/dashboard'}
                    variant={plan.highlighted ? 'primary' : 'secondary'}
                    size="lg"
                    className="w-full"
                  >
                    <span>{plan.ctaLabel}</span>
                    <ArrowRight className="h-4 w-4" />
                  </LandingButton>
                </div>
              </LandingCard>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
