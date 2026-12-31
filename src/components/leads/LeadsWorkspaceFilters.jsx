import { useEffect, useRef, useState } from 'react';
import { ChevronDown, MapPin, RotateCcw } from 'lucide-react';
import CustomSelect from '../common/CustomSelect';

export default function LeadsWorkspaceFilters({
  totalCount,
  visibleCategories,
  hiddenCategories,
  selectedCategory,
  onSelectCategory,
  cities,
  selectedCity,
  onSelectCity,
  activeExtraBadges,
  hasAnyFilter,
  onClearFilters,
}) {
  const [moreOpen, setMoreOpen] = useState(false);
  const moreRef = useRef(null);

  useEffect(() => {
    const handleOutside = (e) => {
      if (moreRef.current && !moreRef.current.contains(e.target)) {
        setMoreOpen(false);
      }
    };
    const handleEsc = (e) => {
      if (e.key === 'Escape') setMoreOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, []);

  const cityOptions = [
    { value: 'All', label: 'All Cities', icon: MapPin },
    ...cities.map((city) => ({
      value: city,
      label: city,
      icon: MapPin,
    })),
  ];

  const activeHiddenCategory = hiddenCategories.find(
    (item) => item.name === selectedCategory
  );

  return (
    <div className="space-y-3 rounded-2xl border border-[#F0D5DC]/80 bg-white p-4 shadow-[0_1px_2px_rgba(46,11,22,0.04),0_6px_20px_rgba(46,11,22,0.04)] dark:border-[#322d3d] dark:bg-[#1c1a22] dark:shadow-[0_4px_24px_rgba(0,0,0,0.35)]">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        {/* Latest 7 Category Pills + More Dropdown */}
        <div className="flex min-w-0 flex-1 items-center gap-2">
          <div
            role="tablist"
            aria-label="Filter leads by business category"
            className="flex min-w-0 items-center gap-2 overflow-x-auto pb-1 lg:pb-0"
          >
            <button
              type="button"
              role="tab"
              aria-selected={selectedCategory === 'All'}
              onClick={() => onSelectCategory('All')}
              className={[
                'inline-flex shrink-0 items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold transition',
                selectedCategory === 'All'
                  ? 'bg-gradient-to-r from-[#AD2B52] to-[#731633] text-white shadow-xs'
                  : 'border border-[#F0D5DC] bg-[#FBF4F6] text-[#5D3F4B] hover:border-[#F7B5C3] hover:text-[#8B1E3F] dark:border-[#322d3d] dark:bg-[#24212c] dark:text-[#c4bed0] dark:hover:border-[#F7B5C3]/50 dark:hover:text-[#F7B5C3]',
              ].join(' ')}
            >
              <span>All Leads</span>
              <span
                className={[
                  'rounded-full px-1.5 py-0.5 text-[10px] font-bold tabular-nums',
                  selectedCategory === 'All'
                    ? 'bg-white/20 text-white'
                    : 'bg-white text-[#8B1E3F] dark:bg-[#1c1a22] dark:text-[#F7B5C3]',
                ].join(' ')}
              >
                {totalCount}
              </span>
            </button>

            {visibleCategories.map(({ name, count }) => {
              const active = selectedCategory === name;
              return (
                <button
                  key={name}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => onSelectCategory(name)}
                  className={[
                    'inline-flex shrink-0 items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold transition',
                    active
                      ? 'bg-gradient-to-r from-[#AD2B52] to-[#731633] text-white shadow-xs'
                      : 'border border-[#F0D5DC] bg-[#FBF4F6] text-[#5D3F4B] hover:border-[#F7B5C3] hover:text-[#8B1E3F] dark:border-[#322d3d] dark:bg-[#24212c] dark:text-[#c4bed0] dark:hover:border-[#F7B5C3]/50 dark:hover:text-[#F7B5C3]',
                  ].join(' ')}
                >
                  <span>{name}</span>
                  <span
                    className={[
                      'rounded-full px-1.5 py-0.5 text-[10px] font-bold tabular-nums',
                      active
                        ? 'bg-white/20 text-white'
                        : 'bg-white text-[#8B1E3F] dark:bg-[#1c1a22] dark:text-[#F7B5C3]',
                    ].join(' ')}
                  >
                    {count}
                  </span>
                </button>
              );
            })}

            {/* Keep rotated-out category visible as an active pill when selected */}
            {activeHiddenCategory && (
              <button
                type="button"
                role="tab"
                aria-selected="true"
                onClick={() => onSelectCategory(activeHiddenCategory.name)}
                className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-gradient-to-r from-[#AD2B52] to-[#731633] px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition"
              >
                <span>{activeHiddenCategory.name}</span>
                <span className="rounded-full bg-white/20 px-1.5 py-0.5 text-[10px] font-bold tabular-nums text-white">
                  {activeHiddenCategory.count}
                </span>
              </button>
            )}
          </div>

          {hiddenCategories.length > 0 && (
            <div ref={moreRef} className="relative shrink-0">
              <button
                type="button"
                aria-expanded={moreOpen}
                onClick={() => setMoreOpen((o) => !o)}
                className={[
                  'inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition',
                  moreOpen || activeHiddenCategory
                    ? 'border-[#8B1E3F] bg-[#FDF2F4] text-[#8B1E3F] dark:border-[#F7B5C3]/50 dark:bg-[#24212c] dark:text-[#F7B5C3]'
                    : 'border-[#F0D5DC] bg-[#FBF4F6] text-[#5D3F4B] hover:border-[#F7B5C3] hover:text-[#8B1E3F] dark:border-[#322d3d] dark:bg-[#24212c] dark:text-[#c4bed0] dark:hover:text-[#F7B5C3]',
                ].join(' ')}
              >
                <span>More ({hiddenCategories.length})</span>
                <ChevronDown
                  className={`h-3.5 w-3.5 transition-transform ${
                    moreOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {moreOpen && (
                <div className="absolute right-0 z-30 mt-1.5 w-56 rounded-xl border border-[#F0D5DC] bg-white p-1.5 shadow-[0_12px_32px_rgba(46,11,22,0.14)] dark:border-[#322d3d] dark:bg-[#1c1a22] dark:shadow-[0_12px_32px_rgba(0,0,0,0.55)]">
                  <div className="px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-[#6E4E58] dark:text-[#c4bed0]">
                    Older Categories
                  </div>
                  <div className="max-h-56 space-y-0.5 overflow-y-auto">
                    {hiddenCategories.map(({ name, count }) => {
                      const active = selectedCategory === name;
                      return (
                        <button
                          key={name}
                          type="button"
                          onClick={() => {
                            onSelectCategory(name);
                            setMoreOpen(false);
                          }}
                          className={[
                            'flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-xs font-medium transition',
                            active
                              ? 'bg-[#FDF2F4] font-semibold text-[#8B1E3F] dark:bg-[#24212c] dark:text-[#F7B5C3]'
                              : 'text-[#221016] hover:bg-[#FDF2F4] hover:text-[#8B1E3F] dark:text-[#f5f3f7] dark:hover:bg-[#24212c] dark:hover:text-[#F7B5C3]',
                          ].join(' ')}
                        >
                          <span className="truncate">{name}</span>
                          <span className="rounded-full bg-[#FBF4F6] px-1.5 py-0.5 text-[10px] font-bold tabular-nums text-[#8B1E3F] dark:bg-[#141318] dark:text-[#F7B5C3]">
                            {count}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Compact City Dropdown + Clear Filters */}
        <div className="flex shrink-0 flex-wrap items-center gap-2">
          <div className="w-44">
            <CustomSelect
              id="leads-city-filter"
              value={selectedCity}
              onChange={onSelectCity}
              options={cityOptions}
            />
          </div>

          {hasAnyFilter && (
            <button
              type="button"
              onClick={onClearFilters}
              className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-[#E5C8D3] bg-[#FDF2F4] px-3 text-xs font-semibold text-[#8B1E3F] transition hover:bg-[#FCE7EC] dark:border-[#6E263D] dark:bg-[#24212c] dark:text-[#F7B5C3] dark:hover:bg-[#3A1422]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Clear Filters</span>
            </button>
          )}
        </div>
      </div>

      {activeExtraBadges.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 border-t border-[#F0D5DC]/60 pt-2.5 text-[11px] dark:border-[#322d3d]">
          <span className="font-semibold text-[#6E4E58] dark:text-[#c4bed0]">
            Active segment:
          </span>
          {activeExtraBadges.map((badge) => (
            <span
              key={badge}
              className="rounded-full border border-[#F7B5C3] bg-[#FDF2F4] px-2.5 py-0.5 font-semibold text-[#8B1E3F] dark:border-[#6E263D] dark:bg-[#24212c] dark:text-[#F7B5C3]"
            >
              {badge}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
