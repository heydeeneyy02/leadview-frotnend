import { lazy, Suspense } from 'react';
import { MotionConfig } from 'framer-motion';
import LandingNavbar from '../components/landing/LandingNavbar';
import HeroSection from '../components/landing/HeroSection';

const ProductShowcaseSection = lazy(() => import('../components/landing/ProductShowcaseSection'));
const BenefitsSection = lazy(() => import('../components/landing/BenefitsSection'));
const FeaturesSection = lazy(() => import('../components/landing/FeaturesSection'));
const HowItWorksSection = lazy(() => import('../components/landing/HowItWorksSection'));
const UseCasesSection = lazy(() => import('../components/landing/UseCasesSection'));
const ProductDemoSection = lazy(() => import('../components/landing/ProductDemoSection'));
const PricingSection = lazy(() => import('../components/landing/PricingSection'));
const FaqSection = lazy(() => import('../components/landing/FaqSection'));
const FinalCtaSection = lazy(() =>
  import('../components/landing/FinalCtaSection').then((m) => ({ default: m.FinalCtaSection }))
);
const LandingFooter = lazy(() =>
  import('../components/landing/FinalCtaSection').then((m) => ({ default: m.LandingFooter }))
);

export default function LandingPage() {
  return (
    <MotionConfig reducedMotion="user">
      <div className="landing-theme min-h-screen w-full overflow-x-clip">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-xl focus:bg-[#390D1C] focus:px-4 focus:py-2 focus:text-xs focus:font-semibold focus:text-white focus:shadow-lg"
        >
          Skip to main content
        </a>

        <LandingNavbar />

        <main id="main-content">
          <HeroSection />
          <Suspense fallback={<div className="h-24" aria-hidden="true" />}>
            <ProductShowcaseSection />
            <BenefitsSection />
            <FeaturesSection />
            <HowItWorksSection />
            <UseCasesSection />
            <ProductDemoSection />
            <PricingSection />
            <FaqSection />
            <FinalCtaSection />
          </Suspense>
        </main>

        <Suspense fallback={null}>
          <LandingFooter />
        </Suspense>
      </div>
    </MotionConfig>
  );
}
