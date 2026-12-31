import { useEffect, useRef, useState } from 'react';
import { Columns3, Check } from 'lucide-react';

const OPTIONAL_COLUMNS = [
  { key: 'owner', label: 'Owner' },
  { key: 'phone', label: 'Phone' },
  { key: 'email', label: 'Email' },
  { key: 'area', label: 'Area' },
  { key: 'is24x7', label: '24/7' },
  { key: 'website', label: 'Website' },
];

export default function ColumnToggleMenu({ visibleColumns, onToggleColumn }) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    window.addEventListener('keydown', handleKey);
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      window.removeEventListener('keydown', handleKey);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [open]);

  const activeCount = OPTIONAL_COLUMNS.filter((c) => visibleColumns[c.key]).length;

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        className="inline-flex h-9 items-center gap-2 rounded-xl border border-[#E4C6CF] bg-white px-3 text-xs font-semibold text-[#6E4E58] transition-all duration-150 hover:border-[#D9A7B5] hover:bg-[#FDF2F4] hover:text-[#8B1E3F] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8B1E3F]/30 dark:border-[#4A2030] dark:bg-[#240E16] dark:text-[#D8B4C0] dark:hover:border-[#6E2E46] dark:hover:bg-[#31131E] dark:hover:text-[#F7B5C3]"
      >
        <Columns3 className="h-3.5 w-3.5 text-[#8A6572] dark:text-[#948ca3]" />
        <span>Columns</span>
        <span className="inline-flex h-5 min-w-[26px] items-center justify-center rounded-full bg-[#FDF2F4] px-1.5 text-[10px] font-bold tabular-nums text-[#8B1E3F] ring-1 ring-[#F0D5DC] dark:bg-[#3A1422] dark:text-[#F7B5C3] dark:ring-[#6E263D]">
          {activeCount}/{OPTIONAL_COLUMNS.length}
        </span>
      </button>

      {open && (
        <div className="absolute right-0 z-30 mt-1.5 w-48 rounded-xl border border-[#F0D5DC] bg-white p-1.5 shadow-lg dark:border-[#322d3d] dark:bg-[#1c1a22] dark:shadow-[0_12px_32px_rgba(0,0,0,0.45)]">
          <div className="px-2.5 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-[#6E4E58] dark:text-[#c4bed0]">
            Toggle Columns
          </div>
          {OPTIONAL_COLUMNS.map((col) => {
            const checked = Boolean(visibleColumns[col.key]);
            return (
              <button
                key={col.key}
                type="button"
                onClick={() => onToggleColumn(col.key)}
                className="flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-xs font-medium text-[#221016] transition hover:bg-[#FDF2F4] dark:text-[#f5f3f7] dark:hover:bg-[#24212c]"
              >
                <span>{col.label}</span>
                <span
                  className={[
                    'flex h-4 w-4 items-center justify-center rounded border transition-colors',
                    checked
                      ? 'border-[#8B1E3F] bg-[#8B1E3F] text-white dark:border-[#A8284F] dark:bg-[#A8284F]'
                      : 'border-[#F0D5DC] bg-white dark:border-[#322d3d] dark:bg-[#24212c]',
                  ].join(' ')}
                >
                  {checked && <Check className="h-3 w-3" />}
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
