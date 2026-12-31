import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Database, Loader2, MailCheck, MapPin, Radio } from 'lucide-react';

const SCRAPER_STEPS = [
  {
    id: 1,
    label: 'Scanning Google Maps',
    detail: 'Loading matching local business listings',
    icon: MapPin,
    minProgress: 0,
    completeAt: 36,
  },
  {
    id: 2,
    label: 'Extracting Ratings, Phones & Websites',
    detail: 'Parsing ratings, reviews, and contact details',
    icon: Database,
    minProgress: 36,
    completeAt: 72,
  },
  {
    id: 3,
    label: 'Running 3-Tier Email Discovery',
    detail: 'Crawling websites & verifying public emails',
    icon: MailCheck,
    minProgress: 72,
    completeAt: 100,
  },
];

const TICKER_MESSAGES = [
  'Loading matching local business listings...',
  'Checking ratings, reviews & phone formats...',
  'Discovering & verifying public emails...',
  'Calculating lead scores for your active mode...',
];

export default function ScraperProgressStepper({ isScanning, progress = 0 }) {
  const [tickerIdx, setTickerIdx] = useState(0);

  useEffect(() => {
    if (!isScanning) return undefined;
    const timer = setInterval(() => {
      setTickerIdx((prev) => (prev + 1) % TICKER_MESSAGES.length);
    }, 2200);
    return () => clearInterval(timer);
  }, [isScanning]);

  return (
    <AnimatePresence>
      {isScanning && (
        <motion.div
          initial={{ opacity: 0, height: 0, marginTop: 0 }}
          animate={{ opacity: 1, height: 'auto', marginTop: 16 }}
          exit={{ opacity: 0, height: 0, marginTop: 0 }}
          transition={{ duration: 0.25, ease: 'easeOut' }}
          className="overflow-hidden"
        >
          <div className="rounded-2xl border border-[#F7B5C3]/80 bg-gradient-to-br from-[#FDF4F6] via-white to-[#FAF0F3] p-5 shadow-[0_6px_24px_rgba(139,30,63,0.08)] backdrop-blur-sm dark:border-[#6E263D] dark:from-[#261018] dark:via-[#1c1a22] dark:to-[#210D14]">
            {/* Header Row */}
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#10B981]/30 bg-[#ECFDF5] px-2.5 py-0.5 text-[11px] font-semibold text-[#047857] dark:bg-[#0E261E] dark:text-[#34D399]">
                  <span className="relative flex h-2 w-2">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#10B981] opacity-75" />
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-[#10B981]" />
                  </span>
                  <Radio className="h-3 w-3" />
                  <span>Scanning...</span>
                </span>

                <span className="text-xs font-bold text-[#8B1E3F] dark:text-[#F7B5C3]">
                  Live Extraction Pipeline
                </span>
              </div>

              <span className="rounded-full bg-[#FCE7EC] px-2.5 py-0.5 text-xs font-extrabold tabular-nums text-[#8B1E3F] dark:bg-[#3A1422] dark:text-[#F7B5C3]">
                {progress}%
              </span>
            </div>

            {/* Shimmer Progress Bar */}
            <div className="relative mb-2.5 h-2.5 w-full overflow-hidden rounded-full bg-[#EFE0E5] dark:bg-[#3B1825]">
              <motion.div
                className="relative h-full overflow-hidden rounded-full bg-gradient-to-r from-[#C44569] via-[#9E2348] to-[#731633] dark:from-[#F7B5C3] dark:to-[#AD2B52]"
                initial={{ width: '0%' }}
                animate={{ width: `${Math.max(8, progress)}%` }}
                transition={{ duration: 0.3, ease: 'easeOut' }}
              >
                <motion.div
                  aria-hidden="true"
                  className="absolute inset-y-0 w-1/2 bg-gradient-to-r from-transparent via-white/45 to-transparent"
                  animate={{ x: ['-100%', '220%'] }}
                  transition={{
                    repeat: Infinity,
                    duration: 1.4,
                    ease: 'linear',
                  }}
                />
              </motion.div>
            </div>

            {/* Rotating Live Status Ticker */}
            <div className="mb-4 flex h-5 items-center overflow-hidden">
              <AnimatePresence mode="wait">
                <motion.p
                  key={tickerIdx}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.22 }}
                  className="text-[11px] font-medium text-[#5D3F4B] dark:text-[#c4bed0]"
                >
                  {TICKER_MESSAGES[tickerIdx]}
                </motion.p>
              </AnimatePresence>
            </div>

            {/* 3-Step Horizontal Stepper */}
            <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
              {SCRAPER_STEPS.map((step) => {
                const Icon = step.icon;
                const isDone = progress >= step.completeAt;
                const isActive = !isDone && progress >= step.minProgress;

                return (
                  <div
                    key={step.id}
                    className={[
                      'flex items-start gap-3 rounded-xl border p-3 transition-all',
                      isActive
                        ? 'border-[#9E2049] bg-white shadow-[0_4px_16px_rgba(139,30,63,0.08)] dark:border-[#F7B5C3]/60 dark:bg-[#1c1a22]'
                        : isDone
                        ? 'border-[#10B981]/35 bg-[#ECFDF5]/75 dark:border-[#10B981]/30 dark:bg-[#0E261E]/60'
                        : 'border-[#E5C8D3]/70 bg-white/55 opacity-60 dark:border-[#322d3d] dark:bg-[#141318]/50',
                    ].join(' ')}
                  >
                    <div className="relative shrink-0">
                      {isActive && (
                        <span
                          aria-hidden="true"
                          className="absolute -inset-1 animate-ping rounded-xl bg-[#8B1E3F]/25 dark:bg-[#F7B5C3]/25"
                        />
                      )}
                      <div
                        className={[
                          'relative flex h-7 w-7 items-center justify-center rounded-lg',
                          isDone
                            ? 'bg-[#10B981] text-white'
                            : isActive
                            ? 'bg-[#8B1E3F] text-white'
                            : 'bg-[#F6E9EE] text-[#6E4E58] dark:bg-[#24212c] dark:text-[#c4bed0]',
                        ].join(' ')}
                      >
                        {isDone ? (
                          <motion.span
                            initial={{ scale: 0.4, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            transition={{ type: 'spring', stiffness: 400, damping: 20 }}
                          >
                            <Check className="h-3.5 w-3.5" />
                          </motion.span>
                        ) : isActive ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <Icon className="h-3.5 w-3.5" />
                        )}
                      </div>
                    </div>

                    <div className="min-w-0">
                      <div className="text-xs font-bold text-[#221016] dark:text-[#f5f3f7]">
                        {step.id}. {step.label}
                      </div>
                      <div className="mt-0.5 text-[11px] text-[#5D3F4B] dark:text-[#c4bed0]">
                        {step.detail}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
