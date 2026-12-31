import { useEffect, useMemo, useRef, useState } from 'react';
import { Clock, Compass, MapPin, Plus, X } from 'lucide-react';
import { useLeads } from '../../context/LeadContext';
import { CITY_SUGGESTIONS, rankSuggestions } from '../../data/searchSuggestions';

const QUICK_CITIES = ['Chennai', 'Coimbatore', 'Madurai', 'Bengaluru'];

const QUICK_REGIONS = [
  {
    label: 'TN Metros',
    cities: ['Chennai', 'Coimbatore', 'Madurai'],
  },
];

const RECENT_CITIES_KEY = 'leadfinder_recent_cities';

export function recordRecentCities(cities = []) {
  if (!Array.isArray(cities) || cities.length === 0) return;
  try {
    const existing = JSON.parse(localStorage.getItem(RECENT_CITIES_KEY) || '[]');
    const merged = [...cities, ...(Array.isArray(existing) ? existing : [])];
    const unique = [];
    const seen = new Set();
    for (const city of merged) {
      const cleaned = String(city || '').trim();
      if (!cleaned) continue;
      const key = cleaned.toLowerCase();
      if (!seen.has(key)) {
        seen.add(key);
        unique.push(cleaned);
      }
      if (unique.length >= 3) break;
    }
    localStorage.setItem(RECENT_CITIES_KEY, JSON.stringify(unique));
  } catch {
    // Ignore localStorage quota/access errors
  }
}

function readRecentCities() {
  try {
    const parsed = JSON.parse(localStorage.getItem(RECENT_CITIES_KEY) || '[]');
    return Array.isArray(parsed) ? parsed.slice(0, 3) : [];
  } catch {
    return [];
  }
}

function HighlightedMatch({ text, query }) {
  const q = query.trim();
  if (!q) return <span>{text}</span>;

  const idx = text.toLowerCase().indexOf(q.toLowerCase());
  if (idx === -1) return <span>{text}</span>;

  const before = text.slice(0, idx);
  const match = text.slice(idx, idx + q.length);
  const after = text.slice(idx + q.length);

  return (
    <span>
      {before}
      <mark className="bg-[#FDF2F4] font-bold text-[#8B1E3F] dark:bg-[#3A1422] dark:text-[#F7B5C3]">
        {match}
      </mark>
      {after}
    </span>
  );
}

export default function SearchCityInput({
  selectedCities,
  onChange,
  inputRef = null,
  hasError = false,
  onClearError = null,
}) {
  const { leads, history } = useLeads();
  const [inputValue, setInputValue] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const [recentCities, setRecentCities] = useState(() => readRecentCities());
  const containerRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setShowSuggestions(false);
        setHighlightedIndex(-1);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const addCity = (cityName) => {
    const trimmed = cityName.trim();
    if (!trimmed) return;
    const exists = selectedCities.some(
      (c) => c.toLowerCase() === trimmed.toLowerCase()
    );
    if (!exists) {
      onChange([...selectedCities, trimmed]);
    }
    recordRecentCities([trimmed]);
    setRecentCities(readRecentCities());
    setInputValue('');
    setHighlightedIndex(-1);
  };

  const addRegionCities = (regionCities) => {
    const next = [...selectedCities];
    regionCities.forEach((city) => {
      if (!next.some((c) => c.toLowerCase() === city.toLowerCase())) {
        next.push(city);
      }
    });
    onChange(next);
    recordRecentCities(regionCities);
    setRecentCities(readRecentCities());
    setInputValue('');
    setHighlightedIndex(-1);
  };

  const removeCity = (cityToRemove) => {
    onChange(selectedCities.filter((c) => c !== cityToRemove));
  };

  const trimmedQuery = inputValue.trim();

  const allCityCandidates = useMemo(() => {
    const selectedSet = new Set(selectedCities.map((c) => c.toLowerCase()));
    const fromLeads = (leads || []).map((l) => l.city);
    const fromHistory = (history || []).flatMap((h) => h.cities || []);
    return [...CITY_SUGGESTIONS, ...fromLeads, ...fromHistory].filter(
      (city) => city && !selectedSet.has(String(city).trim().toLowerCase())
    );
  }, [leads, history, selectedCities]);

  const typedMatches = useMemo(() => {
    if (!trimmedQuery) return [];
    return rankSuggestions(allCityCandidates, trimmedQuery, 8);
  }, [allCityCandidates, trimmedQuery]);

  const dropdownItems = useMemo(() => {
    if (!trimmedQuery) return [];
    if (typedMatches.length > 0) return typedMatches;
    return [trimmedQuery];
  }, [trimmedQuery, typedMatches]);

  const handleKeyDown = (e) => {
    if (e.key === 'Escape') {
      setShowSuggestions(false);
      setHighlightedIndex(-1);
      return;
    }

    if (e.key === 'ArrowDown' && showSuggestions && dropdownItems.length > 0) {
      e.preventDefault();
      setHighlightedIndex((prev) =>
        prev < dropdownItems.length - 1 ? prev + 1 : 0
      );
      return;
    }

    if (e.key === 'ArrowUp' && showSuggestions && dropdownItems.length > 0) {
      e.preventDefault();
      setHighlightedIndex((prev) =>
        prev > 0 ? prev - 1 : dropdownItems.length - 1
      );
      return;
    }

    if (e.key === 'Enter' || e.key === ',') {
      if (e.key === 'Enter' && highlightedIndex >= 0 && dropdownItems[highlightedIndex]) {
        e.preventDefault();
        addCity(dropdownItems[highlightedIndex]);
        return;
      }

      if (trimmedQuery) {
        e.preventDefault();
        addCity(trimmedQuery);
      } else if (e.key === ',') {
        e.preventDefault();
      }
      // If Enter on empty input with no highlighted item, let <form> submit Search Leads
    } else if (e.key === 'Backspace' && !inputValue && selectedCities.length > 0) {
      removeCity(selectedCities[selectedCities.length - 1]);
    }
  };

  const availableQuickCities = QUICK_CITIES.filter(
    (city) => !selectedCities.some((s) => s.toLowerCase() === city.toLowerCase())
  );

  const availableRecentCities = recentCities.filter(
    (city) => !selectedCities.some((s) => s.toLowerCase() === city.toLowerCase())
  );

  const hasEmptyPopoverContent =
    availableQuickCities.length > 0 ||
    QUICK_REGIONS.length > 0 ||
    availableRecentCities.length > 0;

  return (
    <div ref={containerRef} className="relative">
      <div
        className={[
          'flex min-h-[40px] flex-wrap items-center gap-1.5 rounded-xl border bg-white px-2.5 py-1.5 transition dark:bg-[#24212c]',
          hasError
            ? 'border-[#DC2626] ring-2 ring-[#DC2626]/20 dark:border-[#F87171] dark:ring-[#F87171]/20'
            : 'border-[#DFBCC8] hover:border-[#C995A7] focus-within:border-[#9E2049] focus-within:ring-2 focus-within:ring-[#9E2049]/20 dark:border-[#322d3d] dark:hover:border-[#6E263D] dark:focus-within:border-[#F7B5C3]',
        ].join(' ')}
        onClick={() => {
          setRecentCities(readRecentCities());
          setShowSuggestions(true);
        }}
      >
        <MapPin className="h-3.5 w-3.5 shrink-0 text-[#6E4E58] dark:text-[#c4bed0]" />

        {selectedCities.map((city) => (
          <span
            key={city}
            className="inline-flex items-center gap-1 rounded-lg border border-[#F7B5C3] bg-[#FDF2F4] px-2 py-0.5 text-xs font-semibold text-[#8B1E3F] dark:border-[#6E263D] dark:bg-[#3A1422] dark:text-[#F7B5C3]"
          >
            {city}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                removeCity(city);
              }}
              className="rounded-full p-0.5 text-[#8B1E3F]/75 transition hover:bg-[#F7B5C3]/40 hover:text-[#6E1631] dark:text-[#F7B5C3] dark:hover:bg-white/10"
              aria-label={`Remove ${city}`}
            >
              <X className="h-3 w-3" />
            </button>
          </span>
        ))}

        <input
          ref={inputRef}
          type="text"
          value={inputValue}
          onChange={(e) => {
            setInputValue(e.target.value);
            onClearError?.();
            setShowSuggestions(true);
            setHighlightedIndex(-1);
          }}
          onFocus={() => {
            setRecentCities(readRecentCities());
            setShowSuggestions(true);
          }}
          onKeyDown={handleKeyDown}
          placeholder={
            selectedCities.length === 0
              ? 'Add city or locality (e.g. T. Nagar, Chennai)...'
              : 'Add city...'
          }
          autoComplete="off"
          aria-autocomplete="list"
          aria-expanded={showSuggestions}
          className="min-w-[120px] flex-1 bg-transparent text-xs text-[#221016] placeholder-[#6E4E58]/70 outline-none dark:text-[#f5f3f7] dark:placeholder-[#c4bed0]/70"
        />
      </div>

      {showSuggestions && (trimmedQuery ? dropdownItems.length > 0 : hasEmptyPopoverContent) && (
        <div className="absolute left-0 right-0 z-30 mt-1.5 rounded-xl border border-[#F0D5DC] bg-white p-2 shadow-[0_12px_32px_rgba(46,11,22,0.14)] dark:border-[#322d3d] dark:bg-[#1c1a22] dark:shadow-[0_12px_32px_rgba(0,0,0,0.55)]">
          {trimmedQuery ? (
            <div role="listbox" className="max-h-56 space-y-0.5 overflow-y-auto">
              {typedMatches.length > 0 ? (
                typedMatches.map((city, idx) => {
                  const isHighlighted = idx === highlightedIndex;
                  return (
                    <button
                      key={city}
                      type="button"
                      role="option"
                      aria-selected={isHighlighted}
                      onMouseEnter={() => setHighlightedIndex(idx)}
                      onMouseDown={(e) => {
                        e.preventDefault();
                        addCity(city);
                      }}
                      className={[
                        'flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs transition',
                        isHighlighted
                          ? 'bg-[#FDF2F4] text-[#8B1E3F] dark:bg-[#24212c] dark:text-[#F7B5C3]'
                          : 'text-[#221016] hover:bg-[#FDF2F4] dark:text-[#f5f3f7] dark:hover:bg-[#24212c]',
                      ].join(' ')}
                    >
                      <MapPin className="h-3 w-3 shrink-0 opacity-50" />
                      <HighlightedMatch text={city} query={trimmedQuery} />
                    </button>
                  );
                })
              ) : (
                <button
                  type="button"
                  role="option"
                  aria-selected={highlightedIndex === 0}
                  onMouseEnter={() => setHighlightedIndex(0)}
                  onMouseDown={(e) => {
                    e.preventDefault();
                    addCity(trimmedQuery);
                  }}
                  className={[
                    'flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs font-medium transition',
                    highlightedIndex === 0
                      ? 'bg-[#FDF2F4] text-[#8B1E3F] dark:bg-[#24212c] dark:text-[#F7B5C3]'
                      : 'text-[#8B1E3F] hover:bg-[#FDF2F4] dark:text-[#F7B5C3] dark:hover:bg-[#24212c]',
                  ].join(' ')}
                >
                  <Plus className="h-3 w-3 shrink-0" />
                  <span>
                    Add &ldquo;<strong>{trimmedQuery}</strong>&rdquo;
                  </span>
                </button>
              )}
            </div>
          ) : (
            <div className="space-y-2.5 p-0.5">
              <div className="text-[10px] font-bold uppercase tracking-wider text-[#6E4E58] dark:text-[#c4bed0]">
                Suggested Cities
              </div>

              {availableQuickCities.length > 0 && (
                <div>
                  <div className="mb-1 text-[10px] font-semibold text-[#8A6572] dark:text-[#948ca3]">
                    Quick Cities
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {availableQuickCities.map((city) => (
                      <button
                        key={city}
                        type="button"
                        onMouseDown={(e) => {
                          e.preventDefault();
                          addCity(city);
                        }}
                        className="rounded-lg border border-[#F0D5DC] bg-[#FBF4F6] px-2.5 py-1 text-xs font-medium text-[#221016] transition hover:border-[#F7B5C3] hover:bg-[#FDF2F4] hover:text-[#8B1E3F] dark:border-[#322d3d] dark:bg-[#24212c] dark:text-[#f5f3f7] dark:hover:border-[#F7B5C3]/50 dark:hover:text-[#F7B5C3]"
                      >
                        + {city}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div>
                <div className="mb-1 flex items-center gap-1 text-[10px] font-semibold text-[#8A6572] dark:text-[#948ca3]">
                  <Compass className="h-2.5 w-2.5 text-[#8B1E3F] dark:text-[#F7B5C3]" />
                  <span>Quick Regions</span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {QUICK_REGIONS.map((region) => (
                    <button
                      key={region.label}
                      type="button"
                      onMouseDown={(e) => {
                        e.preventDefault();
                        addRegionCities(region.cities);
                      }}
                      className="rounded-lg border border-[#F7B5C3] bg-[#FDF2F4] px-2.5 py-1 text-xs font-semibold text-[#8B1E3F] transition hover:bg-[#8B1E3F] hover:text-white dark:border-[#6E263D] dark:bg-[#3A1422] dark:text-[#F7B5C3] dark:hover:bg-[#A8284F] dark:hover:text-white"
                      title={region.cities.join(', ')}
                    >
                      + {region.label}
                    </button>
                  ))}
                </div>
              </div>

              {availableRecentCities.length > 0 && (
                <div>
                  <div className="mb-1 flex items-center gap-1 text-[10px] font-semibold text-[#8A6572] dark:text-[#948ca3]">
                    <Clock className="h-2.5 w-2.5" />
                    <span>Recent Searches</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {availableRecentCities.map((city) => (
                      <button
                        key={city}
                        type="button"
                        onMouseDown={(e) => {
                          e.preventDefault();
                          addCity(city);
                        }}
                        className="rounded-lg border border-[#E5C8D3] bg-white px-2.5 py-1 text-xs font-medium text-[#5D3F4B] transition hover:border-[#8B1E3F] hover:text-[#8B1E3F] dark:border-[#322d3d] dark:bg-[#141318] dark:text-[#c4bed0] dark:hover:border-[#F7B5C3]/50 dark:hover:text-[#F7B5C3]"
                      >
                        + {city}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
