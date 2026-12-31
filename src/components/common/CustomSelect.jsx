import { useEffect, useId, useRef, useState } from 'react';
import { Check, ChevronDown } from 'lucide-react';

/**
 * Reusable accessible custom dropdown replacing native <select> elements.
 * Supports icons, custom option pills, Escape & click-outside dismissal, and Dark Mode.
 */
export default function CustomSelect({
  value,
  onChange,
  options,
  placeholder = 'Select...',
  id,
  ariaLabel,
  className = '',
  buttonClassName = '',
  menuAlign = 'left',
  compact = false,
  renderSelected,
}) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);
  const generatedId = useId();
  const controlId = id || generatedId;

  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setOpen(false);
      }
    };

    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [open]);

  const selectedOption = options.find((opt) => opt.value === value);

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      <button
        id={controlId}
        type="button"
        aria-label={ariaLabel}
        aria-expanded={open}
        aria-haspopup="listbox"
        onClick={(e) => {
          e.stopPropagation();
          setOpen((prev) => !prev);
        }}
        className={[
          'flex w-full items-center justify-between gap-1.5 border text-left outline-none transition-all',
          compact
            ? 'rounded-full px-2.5 py-1 text-[11px] font-semibold focus-visible:ring-2 focus-visible:ring-[#9E2049]/35'
            : 'h-10 rounded-xl border-[#DFBCC8] bg-white px-3 text-sm text-[#321A25] hover:border-[#C995A7] focus:border-[#9E2049] focus:ring-2 focus:ring-[#9E2049]/20 dark:border-[#322d3d] dark:bg-[#24212c] dark:text-[#f5f3f7] dark:hover:border-[#F7B5C3]/50 dark:focus:border-[#F7B5C3]',
          buttonClassName,
        ].join(' ')}
      >
        <span className="flex min-w-0 items-center gap-1.5 truncate">
          {renderSelected
            ? renderSelected(selectedOption)
            : (
              <>
                {selectedOption?.icon && (
                  <selectedOption.icon className="h-3.5 w-3.5 shrink-0 text-[#8B1E3F] dark:text-[#F7B5C3]" />
                )}
                <span className="truncate">
                  {selectedOption ? selectedOption.label : placeholder}
                </span>
              </>
            )}
        </span>

        <ChevronDown
          className={[
            'shrink-0 transition-transform duration-150',
            compact ? 'h-3 w-3' : 'h-4 w-4 text-[#6E4E58] dark:text-[#c4bed0]',
            open ? 'rotate-180' : '',
          ].join(' ')}
        />
      </button>

      {open && (
        <div
          role="listbox"
          aria-labelledby={controlId}
          onClick={(e) => e.stopPropagation()}
          className={[
            'absolute z-50 mt-1.5 min-w-[170px] overflow-hidden rounded-xl border border-[#F0D5DC] bg-white p-1.5 shadow-[0_10px_30px_rgba(46,11,22,0.12)] dark:border-[#322d3d] dark:bg-[#1c1a22] dark:shadow-[0_12px_32px_rgba(0,0,0,0.5)]',
            menuAlign === 'right' ? 'right-0' : 'left-0 right-0',
          ].join(' ')}
        >
          <div className="max-h-60 space-y-0.5 overflow-y-auto">
            {options.map((opt) => {
              const isSelected = opt.value === value;
              const Icon = opt.icon;
              return (
                <button
                  key={String(opt.value)}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  onClick={() => {
                    onChange(opt.value);
                    setOpen(false);
                  }}
                  className={[
                    'flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-xs font-medium transition-colors',
                    isSelected
                      ? 'bg-[#FDF2F4] font-semibold text-[#8B1E3F] dark:bg-[#24212c] dark:text-[#F7B5C3]'
                      : 'text-[#221016] hover:bg-[#FDF2F4]/80 hover:text-[#8B1E3F] dark:text-[#f5f3f7] dark:hover:bg-[#24212c] dark:hover:text-[#F7B5C3]',
                  ].join(' ')}
                >
                  <span className="flex min-w-0 items-center gap-2 truncate">
                    {Icon && (
                      <Icon
                        className={[
                          'h-3.5 w-3.5 shrink-0',
                          opt.iconClassName || 'text-[#8B1E3F] dark:text-[#F7B5C3]',
                        ].join(' ')}
                      />
                    )}
                    {opt.dotColor && (
                      <span
                        className="h-2 w-2 shrink-0 rounded-full"
                        style={{ backgroundColor: opt.dotColor }}
                      />
                    )}
                    <span className="truncate">{opt.label}</span>
                  </span>

                  {isSelected && (
                    <Check className="h-3.5 w-3.5 shrink-0 text-[#8B1E3F] dark:text-[#F7B5C3]" />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
