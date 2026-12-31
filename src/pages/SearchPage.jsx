import { useNavigate } from 'react-router-dom';
import { motion, MotionConfig } from 'framer-motion';
import { ArrowRight, Globe, MapPin, Radio, TrendingUp } from 'lucide-react';
import { useLeads } from '../context/LeadContext';
import { SCORING_MODES } from '../utils/scoring';
import SearchExecutionCard from '../components/search/SearchExecutionCard';
import SearchPreviewTable from '../components/search/SearchPreviewTable';

const PRESETS = [
  {
    title: 'High-Intent No-Website Leads',
    description: '4.3+ star businesses with 50+ reviews and no website.',
    icon: Globe,
    recommendedMode: SCORING_MODES.WEB_DESIGNER,
    filters: {
      businessType: 'All',
      cities: [],
      reviewsRange: [50, 300],
      minRating: 4.3,
      websiteFilter: 'no_website',
    },
  },
  {
    title: 'Chennai & Bengaluru HVAC',
    description: 'Established climate-control contractors in metro areas.',
    icon: MapPin,
    recommendedMode: SCORING_MODES.WEB_DESIGNER,
    filters: {
      businessType: 'HVAC',
      cities: ['Chennai', 'Bengaluru'],
      reviewsRange: [0, 300],
      minRating: 4.0,
      websiteFilter: 'all',
    },
  },
  {
    title: 'SEO Retainer Prospects',
    description: 'Businesses with existing websites and 100+ reviews.',
    icon: TrendingUp,
    recommendedMode: SCORING_MODES.AGENCY_SEO,
    filters: {
      businessType: 'All',
      cities: [],
      reviewsRange: [100, 300],
      minRating: 4.3,
      websiteFilter: 'has_website',
    },
  },
];

export default function SearchPage() {
  const {
    setFilters,
    setScoringMode,
    scoringMode,
    isScanning,
    leads,
    lastSearchResult,
    clearPreviewResults,
    showToast,
  } = useLeads();
  const navigate = useNavigate();

  const showPreview = !isScanning && Boolean(lastSearchResult);

  const handleBroadenFilters = () => {
    setFilters((prev) => ({
      ...prev,
      reviewsRange: [0, 300],
      minRating: 0,
      websiteFilter: 'all',
    }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleApplyPreset = (preset) => {
    if (isScanning) return;
    setFilters(preset.filters);
    if (preset.recommendedMode && preset.recommendedMode !== scoringMode) {
      setScoringMode(preset.recommendedMode);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
    showToast(`Preset "${preset.title}" loaded - click Search Leads to run.`, 'success');
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="space-y-5">
        {/* Page Header & Live Scraper Badge */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-xl font-extrabold tracking-tight text-[#221016] dark:text-[#f5f3f7]">
              Lead Search
            </h2>
            <p className="mt-0.5 text-xs text-[#5D3F4B] dark:text-[#c4bed0]">
              Extract live local business leads with Playwright &amp; auto-discover emails
            </p>
          </div>

          <span
            className={[
              'inline-flex items-center gap-2 self-start rounded-full border px-3 py-1.5 text-xs font-semibold sm:self-auto',
              isScanning
                ? 'border-[#F7B5C3] bg-[#FDF2F4] text-[#8B1E3F] dark:border-[#6E263D] dark:bg-[#24212c] dark:text-[#F7B5C3]'
                : 'border-[#10B981]/30 bg-[#ECFDF5] text-[#047857] dark:border-[#10B981]/30 dark:bg-[#0E261E] dark:text-[#34D399]',
            ].join(' ')}
          >
            <span className="relative flex h-2 w-2">
              <span
                className={`absolute inline-flex h-full w-full animate-ping rounded-full opacity-75 ${
                  isScanning ? 'bg-[#8B1E3F]' : 'bg-[#10B981]'
                }`}
              />
              <span
                className={`relative inline-flex h-2 w-2 rounded-full ${
                  isScanning ? 'bg-[#8B1E3F]' : 'bg-[#10B981]'
                }`}
              />
            </span>
            <Radio className="h-3.5 w-3.5" />
            <span>{isScanning ? 'Scanning...' : 'Playwright Scraper Active'}</span>
          </span>
        </div>

        {/* Main Search Execution Card */}
        <SearchExecutionCard onReset={clearPreviewResults} />

        {/* Skeleton Preview Rows While Scanning */}
        {isScanning && (
          <motion.section
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            aria-label="Loading preview results"
            className="rounded-2xl border border-[#E5C8D3] bg-white p-5 shadow-[0_1px_2px_rgba(57,13,28,0.05)] dark:border-[#322d3d] dark:bg-[#1c1a22]"
          >
            <div className="mb-4 flex items-center justify-between">
              <div className="h-4 w-36 animate-pulse rounded-lg bg-[#F6E9EE] dark:bg-[#24212c]" />
              <div className="h-8 w-44 animate-pulse rounded-xl bg-[#FDF2F4] dark:bg-[#3A1422]" />
            </div>

            <div className="divide-y divide-[#F0D5DC]/60 dark:divide-[#322d3d]/70">
              {[0, 1, 2, 3].map((row) => (
                <div
                  key={row}
                  className="flex flex-wrap items-center justify-between gap-4 py-3"
                >
                  <div className="flex items-center gap-3">
                    <div className="h-4 w-4 animate-pulse rounded bg-[#EFE0E5] dark:bg-[#24212c]" />
                    <div className="h-10 w-10 animate-pulse rounded-full bg-[#FDF2F4] ring-2 ring-[#F7B5C3]/40 dark:bg-[#24212c] dark:ring-[#322d3d]" />
                    <div className="space-y-1.5">
                      <div className="h-3.5 w-44 animate-pulse rounded bg-[#F6E9EE] dark:bg-[#24212c]" />
                      <div className="h-2.5 w-28 animate-pulse rounded bg-[#FBF4F6] dark:bg-[#141318]" />
                    </div>
                  </div>
                  <div className="flex items-center gap-6">
                    <div className="space-y-1">
                      <div className="h-3 w-24 animate-pulse rounded bg-[#F6E9EE] dark:bg-[#24212c]" />
                      <div className="h-2.5 w-32 animate-pulse rounded bg-[#FBF4F6] dark:bg-[#141318]" />
                    </div>
                    <div className="h-6 w-20 animate-pulse rounded-full bg-[#FDF2F4] dark:bg-[#24212c]" />
                  </div>
                </div>
              ))}
            </div>
          </motion.section>
        )}

        {/* Live Preview Results Table (after search completes) */}
        {showPreview && (
          <SearchPreviewTable
            key={lastSearchResult.runId}
            result={lastSearchResult}
            onBroadenFilters={handleBroadenFilters}
          />
        )}

        {/* Quick Search Presets */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.34, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
          className="rounded-2xl border border-[#E5C8D3] bg-white p-5 shadow-[0_1px_2px_rgba(57,13,28,0.05),0_8px_24px_rgba(57,13,28,0.05)] dark:border-[#322d3d] dark:bg-[#1c1a22] dark:shadow-[0_4px_24px_rgba(0,0,0,0.35)]"
        >
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-base font-bold text-[#221016] dark:text-[#f5f3f7]">
                Quick Search Presets
              </h3>
              <p className="text-xs text-[#5D3F4B] dark:text-[#c4bed0]">
                Load a pre-configured discovery template into the search bar above.
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('/leads')}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#8B1E3F] hover:text-[#6E1631] dark:text-[#F7B5C3] dark:hover:text-white"
            >
              <span>View all {leads.length} saved leads</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
            {PRESETS.map((preset, idx) => (
              <motion.button
                key={preset.title}
                type="button"
                disabled={isScanning}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.28,
                  delay: 0.12 + idx * 0.06,
                  ease: [0.16, 1, 0.3, 1],
                }}
                onClick={() => handleApplyPreset(preset)}
                className="group flex flex-col justify-between rounded-xl border border-[#E5C8D3] bg-[#FBF4F6] p-4 text-left transition hover:border-[#8B1E3F] hover:bg-[#FDF2F4] disabled:opacity-50 dark:border-[#322d3d] dark:bg-[#141318]/70 dark:hover:border-[#F7B5C3]/50 dark:hover:bg-[#24212c]"
              >
                <div>
                  <div className="mb-2 inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#FDF2F4] text-[#8B1E3F] ring-1 ring-[#F7B5C3] dark:bg-[#24212c] dark:text-[#F7B5C3] dark:ring-[#322d3d]">
                    {(() => {
                      const PresetIcon = preset.icon;
                      return <PresetIcon className="h-4 w-4" />;
                    })()}
                  </div>
                  <h4 className="text-sm font-bold text-[#221016] dark:text-[#f5f3f7]">
                    {preset.title}
                  </h4>
                  <p className="mt-1 text-xs text-[#5D3F4B] dark:text-[#c4bed0]">
                    {preset.description}
                  </p>
                </div>

                <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[#8B1E3F] dark:text-[#F7B5C3]">
                  Load preset{' '}
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                </span>
              </motion.button>
            ))}
          </div>
        </motion.div>
      </div>
    </MotionConfig>
  );
}
