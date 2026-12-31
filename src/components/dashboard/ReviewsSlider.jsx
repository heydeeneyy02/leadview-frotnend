export default function ReviewsSlider({ value, onChange, min = 0, max = 300, step = 5 }) {
  const [minVal, maxVal] = value;

  const handleMinChange = (e) => {
    const nextMin = Math.min(Number(e.target.value), maxVal - step);
    onChange([nextMin, maxVal]);
  };

  const handleMaxChange = (e) => {
    const nextMax = Math.max(Number(e.target.value), minVal + step);
    onChange([minVal, nextMax]);
  };

  const minPercent = ((minVal - min) / (max - min)) * 100;
  const maxPercent = ((maxVal - min) / (max - min)) * 100;

  return (
    <div className="w-full">
      {/* Header row with label + inline range badge */}
      <div className="mb-2 flex items-center justify-between gap-2">
        <span className="text-[11px] font-semibold uppercase tracking-wide text-[#6E4E58] dark:text-[#948ca3]">
          Reviews Range
        </span>
        <span className="rounded-md bg-[#FDF2F4] px-2 py-0.5 text-xs font-semibold tabular-nums text-[#8B1E3F] ring-1 ring-[#F0D5DC]/80 dark:bg-[#2E131D] dark:text-[#F7B5C3] dark:ring-[#4A2030]">
          {minVal} - {maxVal >= max ? 'Unlimited' : maxVal}
        </span>
      </div>

      {/* Dual-range track */}
      <div className="relative flex h-5 items-center">
        <div className="h-1.5 w-full rounded-full bg-[#EFE0E5] dark:bg-[#3B1825]" />

        <div
          className="absolute h-1.5 rounded-full bg-gradient-to-r from-[#C44569] to-[#8B1E3F] dark:from-[#F7B5C3] dark:to-[#AD2B52]"
          style={{
            left: `${minPercent}%`,
            width: `${Math.max(0, maxPercent - minPercent)}%`,
          }}
        />

        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={minVal}
          onChange={handleMinChange}
          aria-label="Minimum reviews"
          className="range-thumb absolute inset-0 z-10 h-5 w-full"
        />

        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={maxVal}
          onChange={handleMaxChange}
          aria-label="Maximum reviews"
          className="range-thumb absolute inset-0 z-20 h-5 w-full"
        />
      </div>
    </div>
  );
}
