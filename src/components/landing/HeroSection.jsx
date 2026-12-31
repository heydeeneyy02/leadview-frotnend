import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import gsap from 'gsap';
import {
  ArrowRight,
  BarChart3,
  Mail,
  Play,
  Search,
  Zap,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { LandingButton } from './ui';
import HeroProductPreview from './HeroProductPreview';

const ORBIT_CHIPS = [
  {
    id: 'search',
    label: 'Smart Lead Search',
    icon: Search,
    angleClass: 'rotate-0',
    counterClass: 'rotate-0',
    bobClass: 'lf-chip-bob-1',
  },
  {
    id: 'email',
    label: 'Auto Email Discovery',
    icon: Mail,
    angleClass: 'rotate-[120deg]',
    counterClass: '-rotate-[120deg]',
    bobClass: 'lf-chip-bob-2',
  },
  {
    id: 'chart',
    label: 'Score Analytics',
    icon: BarChart3,
    angleClass: 'rotate-[240deg]',
    counterClass: '-rotate-[240deg]',
    bobClass: 'lf-chip-bob-3',
  },
];

function TargetIllustration() {
  const [tilt, setTilt] = useState({ rotateX: 0, rotateY: 0 });

  const handleMouseMove = (e) => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const xRatio = (e.clientX - rect.left) / rect.width - 0.5;
    const yRatio = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({
      rotateX: Number((-yRatio * 12).toFixed(2)),
      rotateY: Number((xRatio * 12).toFixed(2)),
    });
  };

  const handleMouseLeave = () => {
    setTilt({ rotateX: 0, rotateY: 0 });
  };

  return (
    <div
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="lf-orbit-stage relative mx-auto flex h-[300px] w-[300px] items-center justify-center sm:h-[370px] sm:w-[370px] lg:h-[400px] lg:w-[400px]"
      style={{ perspective: '900px' }}
    >
      {/* 3D Interactive Tilt Wrapper */}
      <div
        className="relative flex h-full w-full items-center justify-center transition-transform duration-300 ease-out"
        style={{
          transform: `rotateX(${tilt.rotateX}deg) rotateY(${tilt.rotateY}deg)`,
          transformStyle: 'preserve-3d',
        }}
      >
        {/* Soft Pulsing Radial Blush Pink Glow Halo */}
        <div
          aria-hidden="true"
          className="lf-halo-pulse pointer-events-none absolute inset-10 rounded-full bg-[radial-gradient(circle,rgba(247,181,195,0.65)_0%,rgba(139,30,63,0.18)_55%,transparent_75%)] blur-2xl dark:bg-[radial-gradient(circle,rgba(139,30,63,0.55)_0%,rgba(247,181,195,0.14)_55%,transparent_75%)]"
        />

        {/* Expanding Radar / Ripple Ring */}
        <div
          aria-hidden="true"
          className="lf-radar-ripple pointer-events-none absolute h-[62%] w-[62%] rounded-full border-2 border-[#8B1E3F]/30 dark:border-[#F7B5C3]/35"
        />

        {/* Delicate Dashed Circular Orbit Ring */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-6 rounded-full border border-dashed border-[#8B1E3F]/20 dark:border-[#F7B5C3]/20"
        />

        {/* Floating Bullseye Target + Dart Arrow */}
        <div className="lf-target-float relative z-10 h-[62%] w-[62%]">
          <div className="lf-target-impact h-full w-full">
            <svg
              viewBox="0 0 320 320"
              className="h-full w-full overflow-visible drop-shadow-[0_22px_34px_rgba(46,11,22,0.24)]"
              aria-hidden="true"
            >
              <defs>
                <linearGradient id="lfTargetRim" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#A8284F" />
                  <stop offset="55%" stopColor="#8B1E3F" />
                  <stop offset="100%" stopColor="#2E0B16" />
                </linearGradient>
                <linearGradient id="lfArrowShaft" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#2E0B16" />
                  <stop offset="100%" stopColor="#8B1E3F" />
                </linearGradient>
              </defs>

              {/* 3D depth rim */}
              <g transform="translate(7, 11)">
                <circle cx="160" cy="160" r="118" fill="#2E0B16" opacity="0.88" />
              </g>

              {/* Target concentric rings */}
              <circle cx="160" cy="160" r="118" fill="url(#lfTargetRim)" />
              <circle cx="160" cy="160" r="92" fill="#FFFFFF" />
              <circle cx="160" cy="160" r="67" fill="url(#lfTargetRim)" />
              <circle cx="160" cy="160" r="43" fill="#FFFFFF" />
              <circle cx="160" cy="160" r="22" fill="url(#lfTargetRim)" />

              {/* Dart Arrow with springy entrance */}
              <g className="lf-dart-enter">
                <g transform="translate(160, 160) rotate(-38) translate(-160, -160)">
                  <line
                    x1="160"
                    y1="160"
                    x2="292"
                    y2="160"
                    stroke="url(#lfArrowShaft)"
                    strokeWidth="8"
                    strokeLinecap="round"
                  />
                  <polygon points="274,160 304,145 295,160 304,175" fill="#2E0B16" />
                  <polygon points="258,160 284,147 277,160 284,173" fill="#8B1E3F" />
                  <circle cx="160" cy="160" r="7" fill="#2E0B16" />
                </g>
              </g>
            </svg>
          </div>
        </div>

        {/* Orbiting Upright Icon Chips (0°, 120°, 240°) */}
        <div className="lf-orbit-spinner pointer-events-none absolute inset-6 z-20">
          {ORBIT_CHIPS.map((chip) => {
            const Icon = chip.icon;
            return (
              <div key={chip.id} className={`absolute inset-0 ${chip.angleClass}`}>
                <div className="absolute left-1/2 top-0 -translate-x-1/2 -translate-y-1/2">
                  {/* Static counter-rotation cancels wrapper angle */}
                  <div className={chip.counterClass}>
                    {/* Dynamic counter-rotation keeps chip upright during 360° orbit */}
                    <div className="lf-orbit-counter">
                      <div className={chip.bobClass}>
                        <div className="group/chip pointer-events-auto relative">
                          <button
                            type="button"
                            aria-label={chip.label}
                            className="flex h-11 w-11 items-center justify-center rounded-2xl border border-[#F0D5DC] bg-white text-[#8B1E3F] shadow-[0_10px_24px_rgba(139,30,63,0.16)] transition-all duration-200 hover:scale-112 hover:border-[#8B1E3F] hover:ring-4 hover:ring-[#F7B5C3]/45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8B1E3F] sm:h-13 sm:w-13 dark:border-[#322d3d] dark:bg-[#1c1a22] dark:text-[#F7B5C3] dark:shadow-[0_12px_28px_rgba(0,0,0,0.45)] dark:hover:border-[#F7B5C3] dark:hover:ring-[#8B1E3F]/40"
                          >
                            <Icon className="h-5 w-5 sm:h-6 sm:w-6" />
                          </button>

                          {/* Micro-tooltip */}
                          <div className="pointer-events-none absolute -top-9 left-1/2 z-30 -translate-x-1/2 whitespace-nowrap rounded-lg border border-[#F0D5DC] bg-[#2E0B16] px-2.5 py-1 text-[10px] font-semibold text-white opacity-0 shadow-lg transition-all duration-150 group-hover/chip:-translate-y-0.5 group-hover/chip:opacity-100 group-focus-within/chip:opacity-100 dark:border-[#322d3d]">
                            {chip.label}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default function HeroSection() {
  const heroRef = useRef(null);
  const { isAuthenticated } = useAuth();

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      gsap.from('.hero-stagger', {
        y: 20,
        opacity: 0,
        duration: 0.65,
        stagger: 0.09,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      });
    }, heroRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="top"
      ref={heroRef}
      className="relative overflow-hidden pb-16 pt-10 sm:pb-24 sm:pt-14 lg:pt-16"
      style={{ background: 'var(--lf-grad-hero)' }}
    >
      {/* Reference-matched diagonal soft blush sweep on right */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 -top-16 h-[520px] w-[520px] rounded-full bg-gradient-to-br from-[#FDF2F4] via-[#F7B5C3]/45 to-transparent blur-2xl dark:from-[#2E0B16]/70 dark:via-[#8B1E3F]/25"
      />

      <div className="lf-container relative z-10">
        {/* 2-Column Split Hero matching reference */}
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-8">
          {/* Left Column: Editorial Headline + CTAs */}
          <div className="text-center lg:col-span-6 lg:text-left">
            <h1 className="hero-stagger lf-display">
              Find Better{' '}
              <span className="text-[#8B1E3F] dark:text-[#F7B5C3]">Leads.</span>{' '}
              <span className="block sm:inline">Grow Faster.</span>
            </h1>

            <p className="hero-stagger lf-lead mx-auto mt-5 max-w-xl lg:mx-0">
              Discover high-quality local businesses with intelligent lead search.
            </p>

            {/* Pill CTAs matching reference */}
            <div className="hero-stagger mt-8 flex flex-wrap items-center justify-center gap-3.5 lg:justify-start">
              {isAuthenticated ? (
                <LandingButton
                  to="/dashboard"
                  variant="primary"
                  size="lg"
                  className="rounded-full px-7"
                >
                  <span>Get Started Free</span>
                  <ArrowRight className="h-4 w-4" />
                </LandingButton>
              ) : (
                <LandingButton
                  to="/signup"
                  variant="primary"
                  size="lg"
                  className="rounded-full px-7"
                >
                  <span>Get Started Free</span>
                  <ArrowRight className="h-4 w-4" />
                </LandingButton>
              )}

              <LandingButton
                href="#interactive-preview"
                variant="secondary"
                size="lg"
                className="rounded-full px-6"
              >
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#8B1E3F] text-white">
                  <Play className="h-2.5 w-2.5 fill-current pl-[1px]" />
                </span>
                <span>Watch Demo</span>
              </LandingButton>
            </div>

            {/* Clean genuine capability strip */}
            <div className="hero-stagger mt-7 flex flex-wrap items-center justify-center gap-3 text-xs font-medium text-[var(--lf-plum-muted)] lg:justify-start">
              <div className="flex -space-x-2" aria-hidden="true">
                {['AR', 'MK', 'DN', 'SR'].map((init) => (
                  <span
                    key={init}
                    className="flex h-7 w-7 items-center justify-center rounded-full border-2 border-white bg-[#2E0B16] text-[10px] font-bold text-[#F7B5C3] dark:border-[#141318]"
                  >
                    {init}
                  </span>
                ))}
              </div>
              <span className="inline-flex items-center gap-1.5">
                <Zap className="h-3.5 w-3.5 text-[#8B1E3F] dark:text-[#F7B5C3]" />
                500 monthly credits • 3-tier email discovery • 1-click CSV export
              </span>
            </div>
          </div>

          {/* Right Column: Interactive Orbiting Target Bullseye */}
          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.65, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6"
          >
            <TargetIllustration />
          </motion.div>
        </div>

        {/* Interactive Dashboard Preview Stage below hero split */}
        <motion.div
          id="interactive-preview"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.25, ease: [0.16, 1, 0.3, 1] }}
          className="mx-auto mt-14 max-w-4xl"
        >
          <HeroProductPreview />
        </motion.div>
      </div>
    </section>
  );
}
