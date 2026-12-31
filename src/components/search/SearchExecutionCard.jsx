import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Globe, GlobeLock, History, LayoutGrid, Loader2, RotateCcw, Search, Star, Target } from 'lucide-react';
import { useLeads } from '../../context/LeadContext';
import { SCORING_MODES } from '../../utils/scoring';
import CustomSelect from '../common/CustomSelect';
import BusinessTypeInput from './BusinessTypeInput';
import SearchCityInput, { recordRecentCities } from './SearchCityInput';
import ReviewsSlider from '../dashboard/ReviewsSlider';
import LiveScanProgress from '../dashboard/LiveScanProgress';
import ScraperProgressStepper from './ScraperProgressStepper';

const WEBSITE_OPTIONS = [
  { value: 'all', label: 'All', icon: LayoutGrid },
  { value: 'no_website', label: 'No Website', icon: GlobeLock },
  { value: 'has_website', label: 'Has Website', icon: Globe },
];

const RATING_OPTIONS = [
  { value: 0, label: 'All Ratings', icon: Star, iconClassName: 'text-[#C89B6D]' },
  { value: 3.5, label: '3.5+ Stars', icon: Star, iconClassName: 'fill-[#C89B6D] text-[#C89B6D]' },
  { value: 4.0, label: '4.0+ Stars', icon: Star, iconClassName: 'fill-[#C89B6D] text-[#C89B6D]' },
  { value: 4.3, label: '4.3+ Stars', icon: Star, iconClassName: 'fill-[#C89B6D] text-[#C89B6D]' },
  { value: 4.5, label: '4.5+ Stars', icon: Star, iconClassName: 'fill-[#C89B6D] text-[#C89B6D]' },
];

export default function SearchExecutionCard({ onReset }) {
  const {
    filters,
    setFilters,
    scoringMode,
    setScoringMode,
    runSearch,
    resetFilters,
    scanStats,
    isScanning,
    history,
    showToast,
  } = useLeads();

  const [errors, setErrors] = useState({ businessType: '', cities: '' });
  const businessTypeInputRef = useRef(null);
  const cityInputRef = useRef(null);

  const latestRun = history?.[0] || null;
  const latestCategory =
    latestRun?.businessType && latestRun.businessType !== 'All'
      ? latestRun.businessType
      : 'All Categories';
  const latestCity =
    latestRun?.cities?.length > 0 ? latestRun.cities.join(', ') : 'All Cities';
  const latestLeadsUrl =
    latestRun?.businessType && latestRun.businessType !== 'All'
      ? `/leads?category=${encodeURIComponent(latestRun.businessType)}`
      : '/leads';

  const handleFormSubmit = (e) => {
    e.preventDefault();
    if (isScanning) return;

    const businessType = (filters.businessType || '').trim();
    const hasBusinessType = Boolean(
      businessType && businessType.toLowerCase() !== 'all'
    );
    const hasCities =
      Array.isArray(filters.cities) &&
      filters.cities.some((c) => c.trim().length > 0);

    if (!hasBusinessType || !hasCities) {
      setErrors({
        businessType: !hasBusinessType ? 'Please enter a Business Type.' : '',
        cities: !hasCities ? 'Please enter a City or Area.' : '',
      });
      showToast(
        'Please enter both Business Type and City/Area before starting the search.',
        'error'
      );
      if (!hasBusinessType) {
        businessTypeInputRef.current?.focus();
      } else if (!hasCities) {
        cityInputRef.current?.focus();
      }
      return;
    }

    setErrors({ businessType: '', cities: '' });
    if (Array.isArray(filters.cities) && filters.cities.length > 0) {
      recordRecentCities(filters.cities);
    }
    runSearch();
  };

  const handleReset = () => {
    setErrors({ businessType: '', cities: '' });
    resetFilters();
    if (onReset) onReset();
  };

  const updateFilter = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  const handleModeSelect = (nextMode) => {
    if (isScanning) return;
    if (nextMode !== scoringMode) {
      setScoringMode(nextMode);
    }
    const recommendedWebsite =
      nextMode === SCORING_MODES.WEB_DESIGNER ? 'no_website' : 'has_website';
    updateFilter('websiteFilter', recommendedWebsite);
  };

  return (
    <motion.section
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
      aria-label="Search Execution Configuration"
      className="rounded-2xl border border-[#E5C8D3] bg-white p-5 shadow-[0_1px_2px_rgba(57,13,28,0.05),0_8px_24px_rgba(57,13,28,0.05)] transition-colors dark:border-[#322d3d] dark:bg-[#1c1a22] dark:shadow-[0_4px_24px_rgba(0,0,0,0.35)]"
    >
      {/* Search Config Header + Last Scan Quick Link */}
      <div className="mb-4 flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="text-sm font-bold text-[#221016] dark:text-[#f5f3f7]">
            Search Configuration
          </h3>
          {latestRun && (
            <Link
              to={latestLeadsUrl}
              className="mt-0.5 inline-flex items-center gap-1.5 text-xs text-[#5D3F4B] transition hover:text-[#8B1E3F] dark:text-[#c4bed0] dark:hover:text-[#F7B5C3]"
            >
              <History className="h-3 w-3 shrink-0 text-[#8B1E3F] dark:text-[#F7B5C3]" />
              <span>
                Last scan: <strong className="font-semibold text-[#221016] dark:text-[#f5f3f7]">{latestCategory}</strong> in{' '}
                <strong className="font-semibold text-[#221016] dark:text-[#f5f3f7]">{latestCity}</strong>
              </span>
              <span className="inline-flex items-center gap-0.5 font-semibold text-[#8B1E3F] dark:text-[#F7B5C3]">
                • View in Leads <ArrowRight className="h-3 w-3" />
              </span>
            </Link>
          )}
        </div>
      </div>

      <form onSubmit={handleFormSubmit}>
      {/* Inline Scoring Mode Selector */}
      <div className="mb-5 rounded-xl border border-[#E5C8D3]/80 bg-[#FBF4F6] p-3 dark:border-[#322d3d] dark:bg-[#141318]/75">
        <div className="mb-2 flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#5D3F4B] dark:text-[#c4bed0]">
            <Target className="h-3.5 w-3.5 text-[#8B1E3F] dark:text-[#F7B5C3]" />
            Scoring Mode &amp; Target Focus
          </span>
          <span className="text-[11px] font-medium text-[#5D3F4B] dark:text-[#c4bed0]">
            Auto-adjusts recommended website filter
          </span>
        </div>

        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          <button
            type="button"
            disabled={isScanning}
            onClick={() => handleModeSelect(SCORING_MODES.WEB_DESIGNER)}
            className={[
              'flex items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-left transition-all',
              scoringMode === SCORING_MODES.WEB_DESIGNER
                ? 'border-[#9E2049] bg-white shadow-xs ring-1 ring-[#9E2049]/20 dark:border-[#F7B5C3]/60 dark:bg-[#24212c]'
                : 'border-transparent bg-white/60 text-[#5D3F4B] hover:bg-white dark:bg-[#1c1a22]/60 dark:text-[#c4bed0] dark:hover:bg-[#1c1a22]',
            ].join(' ')}
          >
            <div>
              <div className="text-xs font-bold text-[#221016] dark:text-[#f5f3f7]">
                Web Designer Mode
              </div>
              <div className="text-[11px] text-[#5D3F4B] dark:text-[#c4bed0]">
                Highlights businesses with <strong className="text-[#8B1E3F] dark:text-[#F7B5C3]">No Website</strong> as HOT
              </div>
            </div>
            <GlobeLock
              className={[
                'h-4 w-4 shrink-0',
                scoringMode === SCORING_MODES.WEB_DESIGNER
                  ? 'text-[#8B1E3F] dark:text-[#F7B5C3]'
                  : 'opacity-50',
              ].join(' ')}
            />
          </button>

          <button
            type="button"
            disabled={isScanning}
            onClick={() => handleModeSelect(SCORING_MODES.AGENCY_SEO)}
            className={[
              'flex items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-left transition-all',
              scoringMode === SCORING_MODES.AGENCY_SEO
                ? 'border-[#9E2049] bg-white shadow-xs ring-1 ring-[#9E2049]/20 dark:border-[#F7B5C3]/60 dark:bg-[#24212c]'
                : 'border-transparent bg-white/60 text-[#5D3F4B] hover:bg-white dark:bg-[#1c1a22]/60 dark:text-[#c4bed0] dark:hover:bg-[#1c1a22]',
            ].join(' ')}
          >
            <div>
              <div className="text-xs font-bold text-[#221016] dark:text-[#f5f3f7]">
                Agency by SEO Mode
              </div>
              <div className="text-[11px] text-[#5D3F4B] dark:text-[#c4bed0]">
                Highlights businesses with <strong className="text-[#0f766e] dark:text-[#5eead4]">Has Website</strong> as bonus
              </div>
            </div>
            <Globe
              className={[
                'h-4 w-4 shrink-0',
                scoringMode === SCORING_MODES.AGENCY_SEO
                  ? 'text-[#0f766e] dark:text-[#5eead4]'
                  : 'opacity-50',
              ].join(' ')}
            />
          </button>
        </div>
      </div>

      {/* Row 1: 3 Equal Columns */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div>
          <label
            htmlFor="search-business-type"
            className="mb-1.5 block text-xs font-semibold text-[#221016] dark:text-[#f5f3f7]"
          >
            Business Type <span className="text-[#8B1E3F] dark:text-[#F7B5C3]">*</span>
          </label>
          <BusinessTypeInput
            inputRef={businessTypeInputRef}
            value={filters.businessType}
            hasError={Boolean(errors.businessType)}
            onClearError={() =>
              setErrors((prev) => ({ ...prev, businessType: '' }))
            }
            onChange={(val) => {
              updateFilter('businessType', val);
              if (val && val !== 'All') {
                setErrors((prev) => ({ ...prev, businessType: '' }));
              }
            }}
          />
          {errors.businessType && (
            <p className="mt-1 text-[11px] font-medium text-[#DC2626] dark:text-[#F87171]">
              {errors.businessType}
            </p>
          )}
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold text-[#221016] dark:text-[#f5f3f7]">
            City <span className="text-[#8B1E3F] dark:text-[#F7B5C3]">*</span>
          </label>
          <SearchCityInput
            inputRef={cityInputRef}
            selectedCities={filters.cities}
            hasError={Boolean(errors.cities)}
            onClearError={() =>
              setErrors((prev) => ({ ...prev, cities: '' }))
            }
            onChange={(cities) => {
              updateFilter('cities', cities);
              if (cities.length > 0) {
                setErrors((prev) => ({ ...prev, cities: '' }));
              }
            }}
          />
          {errors.cities && (
            <p className="mt-1 text-[11px] font-medium text-[#DC2626] dark:text-[#F87171]">
              {errors.cities}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="search-min-rating"
            className="mb-1.5 block text-xs font-semibold text-[#221016] dark:text-[#f5f3f7]"
          >
            Minimum Rating
          </label>
          <CustomSelect
            id="search-min-rating"
            value={filters.minRating}
            onChange={(val) => updateFilter('minRating', val)}
            options={RATING_OPTIONS}
          />
        </div>
      </div>

      {/* Row 2: Aligned Inline Bottom Toolbar */}
      <div className="mt-4 flex flex-wrap items-end justify-between gap-4 border-t border-[#E5C8D3]/70 pt-4 dark:border-[#322d3d]">
        <div className="w-full sm:w-auto">
          <span className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wide text-[#5D3F4B] dark:text-[#948ca3]">
            Website Filter
          </span>
          <div className="inline-flex w-full rounded-xl border border-[#E5C8D3] bg-[#F6E9ED] p-1 dark:border-[#431C2A] dark:bg-[#24212c] sm:w-auto">
            {WEBSITE_OPTIONS.map((option) => {
              const Icon = option.icon;
              const active = filters.websiteFilter === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => updateFilter('websiteFilter', option.value)}
                  className={[
                    'inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all duration-150 sm:flex-initial',
                    active
                      ? 'bg-gradient-to-r from-[#AD2B52] to-[#731633] text-white shadow-sm'
                      : 'text-[#5D3F4B] hover:bg-white/60 hover:text-[#221016] dark:text-[#c4bed0] dark:hover:bg-white/5 dark:hover:text-[#f5f3f7]',
                  ].join(' ')}
                >
                  <Icon className="h-3.5 w-3.5 shrink-0" />
                  <span className="whitespace-nowrap">{option.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="w-full sm:min-w-[220px] sm:max-w-sm sm:flex-1">
          <ReviewsSlider
            value={filters.reviewsRange}
            onChange={(range) => updateFilter('reviewsRange', range)}
          />
        </div>

        <div className="flex w-full items-center justify-end gap-2.5 sm:w-auto">
          <button
            type="button"
            disabled={isScanning}
            onClick={handleReset}
            className="group inline-flex h-10 items-center justify-center gap-1.5 rounded-xl border border-[#DFBCC8] bg-white px-4 text-xs font-semibold text-[#5D3F4B] transition-all duration-150 hover:border-[#9E2049] hover:bg-[#FDF2F4] hover:text-[#8B1E3F] disabled:cursor-not-allowed disabled:opacity-50 dark:border-[#4A2030] dark:bg-[#240E16] dark:text-[#D8B4C0] dark:hover:border-[#6E2E46] dark:hover:text-[#F7B5C3]"
          >
            <RotateCcw className="h-3.5 w-3.5 transition-transform duration-300 group-hover:-rotate-90" />
            <span>Reset</span>
          </button>

          <button
            type="submit"
            disabled={isScanning}
            className="inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-b from-[#AD2B52] to-[#731633] px-5 py-2.5 text-xs font-semibold tracking-[0.01em] text-white shadow-[0_6px_16px_-4px_rgba(139,30,63,0.42),inset_0_1px_0_rgba(255,255,255,0.22)] transition-all duration-150 hover:-translate-y-[1px] hover:brightness-110 active:translate-y-0 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-70 disabled:hover:translate-y-0 sm:flex-none"
          >
            {isScanning ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Search className="h-3.5 w-3.5" />
            )}
            <span>{isScanning ? 'Scanning Maps...' : 'Search Leads'}</span>
          </button>
        </div>
      </div>

      {/* Unified Live Extraction Pipeline (when scanning) */}
      <ScraperProgressStepper isScanning={isScanning} progress={scanStats.progress} />

      {/* Post-Scan Summary Strip (hidden during active scan to avoid duplicate bars) */}
      {!isScanning && (
        <LiveScanProgress scanStats={scanStats} isScanning={isScanning} />
      )}
      </form>
    </motion.section>
  );
}
