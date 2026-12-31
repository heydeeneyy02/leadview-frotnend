import { useEffect, useMemo, useRef, useState } from 'react';
import { Briefcase, Search, X } from 'lucide-react';
import { useLeads } from '../../context/LeadContext';
import {
  BUSINESS_TYPE_SUGGESTIONS,
  rankSuggestions,
} from '../../data/searchSuggestions';
import { CategoryBadgeIcon } from '../../utils/categoryIcons';

const SUGGESTED_PRESETS = [
  'HVAC',
  'Plumbers',
  'Electricians',
  'Roofing',
  'Salons',
  'Dental Clinics',
];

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

export default function BusinessTypeInput({
  value,
  onChange,
  inputRef = null,
  hasError = false,
  onClearError = null,
}) {
  const { leads, history } = useLeads();
  const [open, setOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const containerRef = useRef(null);

  const displayValue = !value || value === 'All' ? '' : value;

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
        setHighlightedIndex(-1);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const allCandidates = useMemo(() => {
    const fromLeads = (leads || []).map((l) => l.category);
    const fromHistory = (history || []).map((h) => h.businessType);
    return [...BUSINESS_TYPE_SUGGESTIONS, ...fromLeads, ...fromHistory];
  }, [leads, history]);

  const trimmedQuery = displayValue.trim();

  const matches = useMemo(() => {
    if (!trimmedQuery) return [];
    return rankSuggestions(allCandidates, trimmedQuery, 8);
  }, [allCandidates, trimmedQuery]);

  const hasExactMatch = matches.some(
    (m) => m.toLowerCase() === trimmedQuery.toLowerCase()
  );

  // When typing and no matches exist, offer custom "Search for ..." option
  const dropdownItems = useMemo(() => {
    if (!trimmedQuery) return [];
    if (matches.length > 0) return matches;
    return [trimmedQuery];
  }, [trimmedQuery, matches]);

  const handleSelect = (nextValue) => {
    onChange(nextValue);
    setOpen(false);
    setHighlightedIndex(-1);
  };

  const handleClear = (e) => {
    e.stopPropagation();
    onChange('All');
    setHighlightedIndex(-1);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Escape') {
      setOpen(false);
      setHighlightedIndex(-1);
      return;
    }

    if (!open || !trimmedQuery || dropdownItems.length === 0) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setHighlightedIndex((prev) =>
        prev < dropdownItems.length - 1 ? prev + 1 : 0
      );
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHighlightedIndex((prev) =>
        prev > 0 ? prev - 1 : dropdownItems.length - 1
      );
    } else if (e.key === 'Enter' && highlightedIndex >= 0) {
      e.preventDefault();
      handleSelect(dropdownItems[highlightedIndex]);
    }
  };

  return (
    <div ref={containerRef} className="relative">
      <div
        className={[
          'flex min-h-[40px] items-center gap-2 rounded-xl border bg-white px-3 py-1.5 transition dark:bg-[#24212c]',
          hasError
            ? 'border-[#DC2626] ring-2 ring-[#DC2626]/20 dark:border-[#F87171] dark:ring-[#F87171]/20'
            : 'border-[#DFBCC8] hover:border-[#C995A7] focus-within:border-[#9E2049] focus-within:ring-2 focus-within:ring-[#9E2049]/20 dark:border-[#322d3d] dark:hover:border-[#6E263D] dark:focus-within:border-[#F7B5C3]',
        ].join(' ')}
        onClick={() => setOpen(true)}
      >
        {displayValue ? (
          <CategoryBadgeIcon
            category={displayValue}
            className="h-3.5 w-3.5 shrink-0 text-[#8B1E3F] dark:text-[#F7B5C3]"
          />
        ) : (
          <Briefcase className="h-3.5 w-3.5 shrink-0 text-[#8B1E3F] dark:text-[#F7B5C3]" />
        )}

        <input
          ref={inputRef}
          id="search-business-type"
          type="text"
          value={displayValue}
          onChange={(e) => {
            const next = e.target.value;
            onChange(next.trim() === '' ? 'All' : next);
            onClearError?.();
            setOpen(true);
            setHighlightedIndex(-1);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={handleKeyDown}
          placeholder="e.g. Dental Clinics, Gyms, Solar Companies..."
          autoComplete="off"
          aria-autocomplete="list"
          aria-expanded={open}
          className="min-w-0 flex-1 bg-transparent text-xs font-medium text-[#221016] placeholder-[#6E4E58]/70 outline-none dark:text-[#f5f3f7] dark:placeholder-[#c4bed0]/70"
        />

        {displayValue && (
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={handleClear}
            aria-label="Clear business type"
            className="rounded-full p-0.5 text-[#6E4E58] transition hover:bg-[#FDF2F4] hover:text-[#8B1E3F] dark:text-[#c4bed0] dark:hover:bg-white/10 dark:hover:text-[#F7B5C3]"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      {open && (
        <div className="absolute left-0 right-0 z-30 mt-1.5 rounded-xl border border-[#F0D5DC] bg-white p-2 shadow-[0_12px_32px_rgba(46,11,22,0.14)] dark:border-[#322d3d] dark:bg-[#1c1a22] dark:shadow-[0_12px_32px_rgba(0,0,0,0.55)]">
          {!trimmedQuery ? (
            <>
              <div className="mb-1.5 px-1 text-[10px] font-bold uppercase tracking-wider text-[#6E4E58] dark:text-[#c4bed0]">
                Suggested Presets
              </div>
              <div className="flex flex-wrap gap-1.5">
                {SUGGESTED_PRESETS.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onMouseDown={(e) => {
                      e.preventDefault();
                      handleSelect(preset);
                    }}
                    className="rounded-lg border border-[#F0D5DC] bg-[#FBF4F6] px-2.5 py-1 text-xs font-medium text-[#221016] transition hover:border-[#F7B5C3] hover:bg-[#FDF2F4] hover:text-[#8B1E3F] dark:border-[#322d3d] dark:bg-[#24212c] dark:text-[#f5f3f7] dark:hover:border-[#F7B5C3]/50 dark:hover:text-[#F7B5C3]"
                  >
                    + {preset}
                  </button>
                ))}
              </div>
            </>
          ) : (
            <div role="listbox" className="max-h-56 space-y-0.5 overflow-y-auto">
              {matches.length > 0 ? (
                matches.map((item, idx) => {
                  const isHighlighted = idx === highlightedIndex;
                  return (
                    <button
                      key={item}
                      type="button"
                      role="option"
                      aria-selected={isHighlighted}
                      onMouseEnter={() => setHighlightedIndex(idx)}
                      onMouseDown={(e) => {
                        e.preventDefault();
                        handleSelect(item);
                      }}
                      className={[
                        'flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs transition',
                        isHighlighted
                          ? 'bg-[#FDF2F4] text-[#8B1E3F] dark:bg-[#24212c] dark:text-[#F7B5C3]'
                          : 'text-[#221016] hover:bg-[#FDF2F4] dark:text-[#f5f3f7] dark:hover:bg-[#24212c]',
                      ].join(' ')}
                    >
                      <Search className="h-3 w-3 shrink-0 opacity-50" />
                      <HighlightedMatch text={item} query={trimmedQuery} />
                    </button>
                  );
                })
              ) : (
                !hasExactMatch && (
                  <button
                    type="button"
                    role="option"
                    aria-selected={highlightedIndex === 0}
                    onMouseEnter={() => setHighlightedIndex(0)}
                    onMouseDown={(e) => {
                      e.preventDefault();
                      handleSelect(trimmedQuery);
                    }}
                    className={[
                      'flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs font-medium transition',
                      highlightedIndex === 0
                        ? 'bg-[#FDF2F4] text-[#8B1E3F] dark:bg-[#24212c] dark:text-[#F7B5C3]'
                        : 'text-[#8B1E3F] hover:bg-[#FDF2F4] dark:text-[#F7B5C3] dark:hover:bg-[#24212c]',
                    ].join(' ')}
                  >
                    <Search className="h-3 w-3 shrink-0" />
                    <span>
                      Search for &ldquo;<strong>{trimmedQuery}</strong>&rdquo;
                    </span>
                  </button>
                )
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
