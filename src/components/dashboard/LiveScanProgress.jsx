import { CheckCircle2, Mail, Radio, SearchCheck, Zap } from 'lucide-react';

export default function LiveScanProgress({ scanStats, isScanning = false }) {
  const { progress, checked, matchesFound, newThisRun, emailsFound = 0, isLive } = scanStats;

  return (
    <div className="mt-4 rounded-xl border border-[#F0D5DC]/80 bg-gradient-to-r from-[#FDF6F8] to-[#FAF0F3] px-4 py-3 dark:border-[#322d3d] dark:from-[#261018] dark:to-[#210D14]">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between lg:gap-4">
        {/* Left: Compact KPI Blocks with tiny soft icon chips */}
        <div className="flex flex-wrap items-center gap-3.5 sm:gap-4">
          {/* Checked */}
          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white text-[#8A6572] ring-1 ring-[#F0D5DC] dark:bg-[#24212c] dark:text-[#948ca3] dark:ring-[#322d3d]">
              <SearchCheck className="h-3.5 w-3.5" />
            </span>
            <div>
              <div className="text-sm font-bold leading-none tabular-nums text-[#221016] dark:text-[#f5f3f7]">
                {checked}
              </div>
              <div className="mt-0.5 text-[10px] font-medium text-[#8A6572] dark:text-[#948ca3]">
                Checked
              </div>
            </div>
          </div>

          <div className="hidden h-6 w-px bg-[#F0D5DC] dark:bg-[#322d3d] sm:block" aria-hidden="true" />

          {/* Matches Found */}
          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#FDF2F4] text-[#8B1E3F] ring-1 ring-[#F7B5C3]/70 dark:bg-[#3A1422] dark:text-[#F7B5C3] dark:ring-[#6E263D]">
              <CheckCircle2 className="h-3.5 w-3.5" />
            </span>
            <div>
              <div className="text-sm font-bold leading-none tabular-nums text-[#8B1E3F] dark:text-[#F7B5C3]">
                {matchesFound}
              </div>
              <div className="mt-0.5 text-[10px] font-medium text-[#8A6572] dark:text-[#948ca3]">
                Matches
              </div>
            </div>
          </div>

          <div className="hidden h-6 w-px bg-[#F0D5DC] dark:bg-[#322d3d] sm:block" aria-hidden="true" />

          {/* New This Run */}
          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#FDF6EC] text-[#C89B6D] ring-1 ring-[#C89B6D]/30 dark:bg-[#2B1F16] dark:text-[#D9B084] dark:ring-[#C89B6D]/25">
              <Zap className="h-3.5 w-3.5" />
            </span>
            <div>
              <div className="text-sm font-bold leading-none tabular-nums text-[#221016] dark:text-[#f5f3f7]">
                {newThisRun}
              </div>
              <div className="mt-0.5 text-[10px] font-medium text-[#8A6572] dark:text-[#948ca3]">
                New Run
              </div>
            </div>
          </div>

          <div className="hidden h-6 w-px bg-[#F0D5DC] dark:bg-[#322d3d] sm:block" aria-hidden="true" />

          {/* Emails Found */}
          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#ECFDF5] text-[#10B981] ring-1 ring-[#10B981]/25 dark:bg-[#0E261E] dark:text-[#34D399] dark:ring-[#10B981]/30">
              <Mail className="h-3.5 w-3.5" />
            </span>
            <div>
              <div className="text-sm font-bold leading-none tabular-nums text-[#047857] dark:text-[#34D399]">
                {emailsFound}
              </div>
              <div className="mt-0.5 text-[10px] font-medium text-[#8A6572] dark:text-[#948ca3]">
                Emails Found
              </div>
            </div>
          </div>
        </div>

        {/* Center: Integrated Shimmer Progress Bar */}
        <div className="flex w-full items-center gap-2.5 lg:max-w-xs lg:flex-1">
          <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#EFE0E5] p-[1px] dark:bg-[#3B1825]">
            <div
              className="animate-rose-shimmer h-full rounded-full bg-gradient-to-r from-[#C44569] via-[#9E2348] to-[#731633] transition-all duration-150 dark:from-[#F7B5C3] dark:via-[#C44569] dark:to-[#AD2B52]"
              style={{ width: `${progress}%` }}
            />
          </div>
          <span className="w-8 shrink-0 text-right text-[11px] font-bold tabular-nums text-[#8A6572] dark:text-[#948ca3]">
            {progress}%
          </span>
        </div>

        {/* Right: Emerald Live Search Pill */}
        <div className="flex shrink-0 items-center justify-end">
          <span
            className={[
              'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold',
              isScanning || isLive
                ? 'border-[#10B981]/30 bg-[#ECFDF5] text-[#047857] dark:border-[#10B981]/30 dark:bg-[#0E261E] dark:text-[#34D399]'
                : 'border-[#F7B5C3] bg-[#FDF2F4] text-[#8B1E3F] dark:border-[#6E263D] dark:bg-[#24212c] dark:text-[#F7B5C3]',
            ].join(' ')}
          >
            <Radio
              className={`h-3 w-3 ${
                isScanning || isLive ? 'animate-pulse text-[#10B981]' : ''
              }`}
            />
            {isScanning ? 'Scanning...' : isLive ? 'Live Search' : 'Restored Run'}
          </span>
        </div>
      </div>
    </div>
  );
}
