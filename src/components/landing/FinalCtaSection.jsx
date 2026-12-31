import { motion } from 'framer-motion';
import { ArrowRight, Compass } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { LandingButton } from './ui';

export function FinalCtaSection() {
  const { isAuthenticated } = useAuth();

  return (
    <section className="lf-section pt-4">
      <div className="lf-container">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.55 }}
          className="lf-bg-burgundy relative overflow-hidden rounded-[28px] px-6 py-14 text-center text-white shadow-[var(--lf-shadow-elevated)] sm:px-12 sm:py-16"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 left-1/2 h-64 w-96 -translate-x-1/2 rounded-full bg-[#9E2049]/40 blur-3xl"
          />

          <div className="relative z-10 mx-auto max-w-2xl">
            <h2 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
              Ready to Find More Leads?
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#E9B9C9] sm:text-base">
              Launch Lead Finder, filter high-intent local businesses, extract verified public emails, and export your first prospect list in seconds.
            </p>
            <div className="mt-7 flex justify-center">
              {isAuthenticated ? (
                <LandingButton to="/dashboard" variant="primary" size="lg" className="rounded-full px-7">
                  <span>Get Started Free</span>
                  <ArrowRight className="h-4 w-4" />
                </LandingButton>
              ) : (
                <LandingButton to="/signup" variant="primary" size="lg" className="rounded-full px-7">
                  <span>Get Started Free</span>
                  <ArrowRight className="h-4 w-4" />
                </LandingButton>
              )}
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

export function LandingFooter() {
  return (
    <footer className="border-t border-[var(--lf-border-subtle)] bg-[var(--lf-bg-card)] py-8">
      <div className="lf-container flex flex-col items-center justify-between gap-4 sm:flex-row">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#390D1C] text-[#E9B9C9]">
            <Compass className="h-4 w-4" />
          </div>
          <span className="text-sm font-bold text-[var(--lf-plum-text)]">
            LeadFinder
          </span>
          <span className="text-xs text-[var(--lf-plum-muted)]">
            • Local Business Lead Intelligence
          </span>
        </div>

        <nav className="flex flex-wrap items-center gap-5 text-xs font-medium text-[var(--lf-plum-muted)]">
          <a href="#features" className="hover:text-[#9E2049] dark:hover:text-[#E9B9C9]">
            Features
          </a>
          <a href="#how-it-works" className="hover:text-[#9E2049] dark:hover:text-[#E9B9C9]">
            How It Works
          </a>
          <a href="#pricing" className="hover:text-[#9E2049] dark:hover:text-[#E9B9C9]">
            Pricing
          </a>
          <a href="#faq" className="hover:text-[#9E2049] dark:hover:text-[#E9B9C9]">
            FAQ
          </a>
        </nav>
      </div>
    </footer>
  );
}
