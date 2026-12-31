import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Mail, Phone, Search, X } from 'lucide-react';
import { useLeads } from '../../context/LeadContext';

function HighlightedText({ text, query }) {
  const q = query.trim();
  if (!q || !text) return <span>{text}</span>;

  const idx = text.toLowerCase().indexOf(q.toLowerCase());
  if (idx === -1) return <span>{text}</span>;

  return (
    <span>
      {text.slice(0, idx)}
      <mark className="rounded bg-[#FDF2F4] px-0.5 font-bold text-[#8B1E3F] dark:bg-[#3A1422] dark:text-[#F7B5C3]">
        {text.slice(idx, idx + q.length)}
      </mark>
      {text.slice(idx + q.length)}
    </span>
  );
}

export default function GlobalLeadSearch() {
  const { leads } = useLeads();
  const navigate = useNavigate();

  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);

  const containerRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    const handleGlobalKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        inputRef.current?.focus();
        setOpen(true);
      }
    };
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
        setHighlightedIndex(-1);
      }
    };
    window.addEventListener('keydown', handleGlobalKeyDown);
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      window.removeEventListener('keydown', handleGlobalKeyDown);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const trimmed = query.trim();

  const matches = useMemo(() => {
    if (!trimmed) return [];
    const q = trimmed.toLowerCase();
    return leads
      .filter((lead) =>
        [
          lead.company,
          lead.category,
          lead.city,
          lead.area,
          lead.phone,
          lead.email || '',
        ]
          .join(' ')
          .toLowerCase()
          .includes(q)
      )
      .slice(0, 8);
  }, [leads, trimmed]);

  const handleSelectLead = (lead) => {
    setOpen(false);
    setHighlightedIndex(-1);
    navigate(
      `/leads?q=${encodeURIComponent(lead.company)}&leadId=${encodeURIComponent(lead.id)}`
    );
  };

  const handleSubmitQuery = () => {
    if (!trimmed) return;
    setOpen(false);
    setHighlightedIndex(-1);
    navigate(`/leads?q=${encodeURIComponent(trimmed)}`);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Escape') {
      setOpen(false);
      setHighlightedIndex(-1);
      inputRef.current?.blur();
      return;
    }

    if (e.key === 'ArrowDown' && matches.length > 0) {
      e.preventDefault();
      setOpen(true);
      setHighlightedIndex((prev) =>
        prev < matches.length - 1 ? prev + 1 : 0
      );
      return;
    }

    if (e.key === 'ArrowUp' && matches.length > 0) {
      e.preventDefault();
      setHighlightedIndex((prev) =>
        prev > 0 ? prev - 1 : matches.length - 1
      );
      return;
    }

    if (e.key === 'Enter') {
      e.preventDefault();
      if (highlightedIndex >= 0 && matches[highlightedIndex]) {
        handleSelectLead(matches[highlightedIndex]);
      } else {
        handleSubmitQuery();
      }
    }
  };

  return (
    <div ref={containerRef} className="relative hidden w-56 md:block lg:w-72">
      <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5D3F4B] dark:text-[#c4bed0]" />

      <input
        ref={inputRef}
        type="text"
        value={query}
        onChange={(e) => {
          setQuery(e.target.value);
          setOpen(true);
          setHighlightedIndex(-1);
        }}
        onFocus={() => {
          if (trimmed) setOpen(true);
        }}
        onKeyDown={handleKeyDown}
        placeholder="Search saved leads..."
        aria-label="Search saved leads"
        aria-expanded={open && Boolean(trimmed)}
        className="h-9 w-full rounded-xl border border-[#DFBCC8] bg-[#FBF4F6] pl-9 pr-9 text-sm text-[#321A25] placeholder-[#5D3F4B]/75 outline-none transition focus:border-[#9E2049] focus:bg-white focus:ring-2 focus:ring-[#9E2049]/20 dark:border-[#322d3d] dark:bg-[#24212c] dark:text-[#f5f3f7] dark:placeholder-[#c4bed0]/70 dark:focus:border-[#F7B5C3] dark:focus:bg-[#1c1a22] dark:focus:ring-[#F7B5C3]/20"
      />

      {query && (
        <button
          type="button"
          onClick={() => {
            setQuery('');
            setOpen(false);
            setHighlightedIndex(-1);
            inputRef.current?.focus();
          }}
          aria-label="Clear search"
          className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-0.5 text-[#5D3F4B] transition hover:bg-[#FDF2F4] hover:text-[#8B1E3F] dark:text-[#c4bed0] dark:hover:bg-white/10 dark:hover:text-[#F7B5C3]"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      )}

      <AnimatePresence>
        {open && trimmed && (
          <motion.div
            initial={{ opacity: 0, y: -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.98 }}
            transition={{ duration: 0.15, ease: [0.16, 1, 0.3, 1] }}
            role="listbox"
            className="absolute left-0 right-0 z-50 mt-2 w-80 overflow-hidden rounded-2xl border border-[#E5C8D3] bg-white shadow-[0_14px_38px_rgba(46,11,22,0.16)] dark:border-[#322d3d] dark:bg-[#1c1a22] dark:shadow-[0_14px_38px_rgba(0,0,0,0.55)] sm:w-96"
          >
            {matches.length === 0 ? (
              <div className="px-4 py-6 text-center text-xs text-[#6E4E58] dark:text-[#c4bed0]">
                No saved leads matching &ldquo;<strong>{trimmed}</strong>&rdquo;
              </div>
            ) : (
              <>
                <div className="max-h-80 divide-y divide-[#F0D5DC]/60 overflow-y-auto dark:divide-[#322d3d]/70">
                  {matches.map((lead, idx) => {
                    const isHot = lead.score >= 85;
                    const isHighlighted = idx === highlightedIndex;
                    return (
                      <button
                        key={lead.id}
                        type="button"
                        role="option"
                        aria-selected={isHighlighted}
                        onMouseEnter={() => setHighlightedIndex(idx)}
                        onClick={() => handleSelectLead(lead)}
                        className={[
                          'flex w-full items-center justify-between gap-3 px-4 py-2.5 text-left transition',
                          isHighlighted
                            ? 'bg-[#FDF2F4] dark:bg-[#24212c]'
                            : 'hover:bg-[#FDF2F4]/70 dark:hover:bg-[#24212c]/70',
                        ].join(' ')}
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <span
                            className={[
                              'flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-xs font-extrabold tabular-nums',
                              isHot
                                ? 'bg-[#8B1E3F] text-white dark:bg-[#A8284F]'
                                : 'bg-[#FDF2F4] text-[#8B1E3F] ring-1 ring-[#F7B5C3] dark:bg-[#24212c] dark:text-[#F7B5C3] dark:ring-[#322d3d]',
                            ].join(' ')}
                          >
                            {lead.score}
                          </span>

                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <span className="truncate text-xs font-bold text-[#221016] dark:text-[#f5f3f7]">
                                <HighlightedText
                                  text={lead.company}
                                  query={trimmed}
                                />
                              </span>
                              {isHot && (
                                <span className="rounded bg-[#FCE7EC] px-1.5 py-0.5 text-[9px] font-bold text-[#8B1E3F] dark:bg-[#3A1422] dark:text-[#F7B5C3]">
                                  HOT
                                </span>
                              )}
                            </div>

                            <div className="mt-0.5 flex flex-wrap items-center gap-x-2 text-[11px] text-[#6E4E58] dark:text-[#c4bed0]">
                              <span>
                                {lead.category} • {lead.city}
                              </span>
                              {lead.phone && (
                                <span className="inline-flex items-center gap-0.5 font-mono text-[10px]">
                                  <Phone className="h-2.5 w-2.5" />
                                  {lead.phone}
                                </span>
                              )}
                              {lead.email && (
                                <span className="inline-flex items-center gap-0.5 truncate text-[10px] text-[#047857] dark:text-[#34D399]">
                                  <Mail className="h-2.5 w-2.5" />
                                  {lead.email}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>

                        <ArrowRight className="h-3.5 w-3.5 shrink-0 text-[#8B1E3F] opacity-60 dark:text-[#F7B5C3]" />
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={handleSubmitQuery}
                  className="flex w-full items-center justify-between border-t border-[#F0D5DC] bg-[#FBF4F6] px-4 py-2 text-[11px] font-semibold text-[#8B1E3F] transition hover:bg-[#FDF2F4] dark:border-[#322d3d] dark:bg-[#141318] dark:text-[#F7B5C3]"
                >
                  <span>View all matches in Leads</span>
                  <span>Enter</span>
                </button>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
