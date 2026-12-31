import { Globe, GlobeLock, LayoutGrid, RotateCcw, Search, Star } from 'lucide-react';
import { BUSINESS_CATEGORIES } from '../../data/mockLeads';
import { useLeads } from '../../context/LeadContext';
import { getCategoryIcon } from '../../utils/categoryIcons';
import CustomSelect from '../common/CustomSelect';
import CityTagInput from './CityTagInput';
import ReviewsSlider from './ReviewsSlider';
import LiveScanProgress from './LiveScanProgress';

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

const CATEGORY_OPTIONS = BUSINESS_CATEGORIES.map((cat) => ({
  value: cat,
  label: cat === 'All' ? 'All Categories' : cat,
  icon: getCategoryIcon(cat),
}));

export default function SearchConfigCard() {
  const { filters, setFilters, runSearch, resetFilters, scanStats, isScanning } = useLeads();

  const updateFilter = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  return (
    <section
      aria-label="Lead Search Configuration"
      className="rounded-2xl border border-[#E5C8D3] bg-white p-5 shadow-[0_1px_2px_rgba(57,13,28,0.05),0_8px_24px_rgba(57,13,28,0.05)] transition-colors dark:border-[#322d3d] dark:bg-[#1c1a22] dark:shadow-[0_4px_24px_rgba(0,0,0,0.35)]"
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-bold text-[#221016] dark:text-[#f5f3f7]">
            Search Configuration
          </h2>
          <p className="text-xs text-[#8A6572] dark:text-[#948ca3]">
            Target local businesses by category, city, review volume, rating, and website presence.
          </p>
        </div>
      </div>

      {/* Row 1: 3 Equal Columns */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {/* 1. Business Type */}
        <div>
          <label
            htmlFor="business-type-select"
            className="mb-1.5 block text-xs font-semibold text-[#221016] dark:text-[#f5f3f7]"
          >
            Business Type
          </label>
          <CustomSelect
            id="business-type-select"
            value={filters.businessType}
            onChange={(val) => updateFilter('businessType', val)}
            options={CATEGORY_OPTIONS}
          />
        </div>

        {/* 2. City Multi-Select */}
        <div>
          <label className="mb-1.5 block text-xs font-semibold text-[#221016] dark:text-[#f5f3f7]">
            City
          </label>
          <CityTagInput
            selectedCities={filters.cities}
            onChange={(cities) => updateFilter('cities', cities)}
          />
        </div>

        {/* 3. Minimum Rating */}
        <div>
          <label
            htmlFor="min-rating-select"
            className="mb-1.5 block text-xs font-semibold text-[#221016] dark:text-[#f5f3f7]"
          >
            Minimum Rating
          </label>
          <CustomSelect
            id="min-rating-select"
            value={filters.minRating}
            onChange={(val) => updateFilter('minRating', val)}
            options={RATING_OPTIONS}
          />
        </div>
      </div>

      {/* Row 2: Aligned Inline Bottom Toolbar */}
      <div className="mt-4 flex flex-wrap items-end justify-between gap-4 border-t border-[#F0D5DC]/70 pt-4 dark:border-[#322d3d]">
        {/* Left: Website Filter Segmented Control */}
        <div className="w-full sm:w-auto">
          <span className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wide text-[#6E4E58] dark:text-[#948ca3]">
            Website Filter
          </span>
          <div className="inline-flex w-full rounded-xl border border-[#EBD1D8] bg-[#F6E9ED] p-1 dark:border-[#431C2A] dark:bg-[#24212c] sm:w-auto">
            {WEBSITE_OPTIONS.map((option) => {
              const Icon = option.icon;
              const active = filters.websiteFilter === option.value;
              const isOpportunity = option.value === 'no_website';

              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => updateFilter('websiteFilter', option.value)}
                  className={[
                    'inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all duration-150 sm:flex-initial',
                    active
                      ? 'bg-gradient-to-r from-[#AD2B52] to-[#731633] text-white shadow-sm'
                      : isOpportunity
                        ? 'text-[#8B1E3F] hover:bg-white/60 dark:text-[#F7B5C3] dark:hover:bg-white/5'
                        : 'text-[#6E4E58] hover:bg-white/60 hover:text-[#221016] dark:text-[#c4bed0] dark:hover:bg-white/5 dark:hover:text-[#f5f3f7]',
                  ].join(' ')}
                >
                  <Icon className="h-3.5 w-3.5 shrink-0" />
                  <span className="whitespace-nowrap">{option.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Center / Flex-1: Reviews Dual-Range Slider */}
        <div className="w-full sm:min-w-[220px] sm:max-w-sm sm:flex-1">
          <ReviewsSlider
            value={filters.reviewsRange}
            onChange={(range) => updateFilter('reviewsRange', range)}
          />
        </div>

        {/* Right: Reset + Search Leads */}
        <div className="flex w-full items-center justify-end gap-2.5 sm:w-auto">
          <button
            type="button"
            disabled={isScanning}
            onClick={resetFilters}
            className="group inline-flex h-10 items-center justify-center gap-1.5 rounded-xl border border-[#E4C6CF] bg-white px-4 text-xs font-semibold text-[#6E4E58] transition-all duration-150 hover:border-[#D9A7B5] hover:bg-[#FDF2F4] hover:text-[#8B1E3F] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8B1E3F]/30 disabled:cursor-not-allowed disabled:opacity-50 dark:border-[#4A2030] dark:bg-[#240E16] dark:text-[#D8B4C0] dark:hover:border-[#6E2E46] dark:hover:bg-[#31131E] dark:hover:text-[#F7B5C3]"
          >
            <RotateCcw className="h-3.5 w-3.5 transition-transform duration-300 group-hover:-rotate-90" />
            <span>Reset</span>
          </button>

          <button
            type="button"
            disabled={isScanning}
            onClick={() => runSearch()}
            className="inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-b from-[#AD2B52] to-[#731633] px-5 py-2.5 text-xs font-semibold tracking-[0.01em] text-white shadow-[0_6px_16px_-4px_rgba(139,30,63,0.42),inset_0_1px_0_rgba(255,255,255,0.22)] transition-all duration-150 hover:-translate-y-[1px] hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8B1E3F]/40 active:translate-y-0 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-65 disabled:hover:translate-y-0 sm:flex-none"
          >
            <Search className={`h-3.5 w-3.5 ${isScanning ? 'animate-spin' : ''}`} />
            <span>{isScanning ? 'Scanning...' : 'Search Leads'}</span>
          </button>
        </div>
      </div>

      {/* Integrated Live Scan Progress Strip */}
      <LiveScanProgress scanStats={scanStats} isScanning={isScanning} />
    </section>
  );
}
