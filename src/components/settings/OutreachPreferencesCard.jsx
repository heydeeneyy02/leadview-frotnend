import { useState } from 'react';
import { motion } from 'framer-motion';
import { Globe, Layers, Minus, Plus, Sliders, Target } from 'lucide-react';
import { SCORING_MODES } from '../../utils/scoring';

const GOAL_STORAGE_KEY = 'leadfinder_daily_goal';
const PAGE_SIZE_KEY = 'leadfinder_page_size';
const DEFAULT_WEBSITE_FILTER_KEY = 'leadfinder_default_website_filter';

function readNumber(key, fallback) {
  try {
    const val = Number(localStorage.getItem(key));
    return Number.isFinite(val) && val > 0 ? val : fallback;
  } catch {
    return fallback;
  }
}

function readString(key, fallback) {
  try {
    return localStorage.getItem(key) || fallback;
  } catch {
    return fallback;
  }
}

export default function OutreachPreferencesCard({
  scoringMode,
  onShowToast,
  resetSignal,
}) {
  const [dailyGoal, setDailyGoal] = useState(() =>
    readNumber(GOAL_STORAGE_KEY, 15)
  );
  const [pageSize, setPageSize] = useState(() =>
    readNumber(PAGE_SIZE_KEY, 50)
  );
  const [websiteDefault, setWebsiteDefault] = useState(() =>
    readString(DEFAULT_WEBSITE_FILTER_KEY, 'auto')
  );
  const [prevSignal, setPrevSignal] = useState(resetSignal);

  if (prevSignal !== resetSignal) {
    setPrevSignal(resetSignal);
    setDailyGoal(15);
    setPageSize(50);
    setWebsiteDefault('auto');
  }

  const updateGoal = (nextValue) => {
    const clamped = Math.max(1, Math.min(200, Number(nextValue) || 15));
    setDailyGoal(clamped);
    try {
      localStorage.setItem(GOAL_STORAGE_KEY, String(clamped));
    } catch {
      // Ignore storage errors
    }
  };

  const handlePageSizeChange = (size) => {
    setPageSize(size);
    try {
      localStorage.setItem(PAGE_SIZE_KEY, String(size));
    } catch {
      // Ignore storage errors
    }
    onShowToast?.(`Default leads per page set to ${size}.`, 'success');
  };

  const handleWebsiteDefaultChange = (mode) => {
    setWebsiteDefault(mode);
    try {
      localStorage.setItem(DEFAULT_WEBSITE_FILTER_KEY, mode);
    } catch {
      // Ignore storage errors
    }
    onShowToast?.(
      mode === 'auto'
        ? 'Search website filter set to auto-follow active scoring mode.'
        : 'Search website filter set to All by default.',
      'success'
    );
  };

  const autoModePreview =
    scoringMode === SCORING_MODES.AGENCY_SEO ? 'Has Website' : 'No Website';

  return (
    <motion.section
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
      className="rounded-2xl border border-[#F0D5DC]/80 bg-white p-5 shadow-[0_1px_2px_rgba(46,11,22,0.04),0_6px_20px_rgba(46,11,22,0.04)] dark:border-[#322d3d] dark:bg-[#1c1a22] dark:shadow-[0_4px_24px_rgba(0,0,0,0.35)] lg:col-span-7"
    >
      <div className="flex items-center gap-2">
        <Sliders className="h-4 w-4 text-[#8B1E3F] dark:text-[#F7B5C3]" />
        <h2 className="text-base font-bold text-[#221016] dark:text-[#f5f3f7]">
          Outreach &amp; Display Preferences
        </h2>
      </div>
      <p className="mt-0.5 text-xs text-[#6E4E58] dark:text-[#c4bed0]">
        Customize daily outreach targets and table defaults synced across your workspace.
      </p>

      <div className="mt-4 space-y-4">
        {/* Daily Outreach Goal */}
        <div className="flex flex-col justify-between gap-3 rounded-xl border border-[#F0D5DC] bg-[#FBF4F6] p-4 dark:border-[#322d3d] dark:bg-[#141318]/70 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-[#8B1E3F] ring-1 ring-[#F0D5DC] dark:bg-[#24212c] dark:text-[#F7B5C3] dark:ring-[#322d3d]">
              <Target className="h-4 w-4" />
            </div>
            <div>
              <div className="text-xs font-bold text-[#221016] dark:text-[#f5f3f7]">
                Daily Outreach Goal
              </div>
              <div className="text-[11px] text-[#6E4E58] dark:text-[#c4bed0]">
                Synced live with the Dashboard Outreach Target Ring
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => updateGoal(dailyGoal - 1)}
              aria-label="Decrease daily outreach goal"
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#DFBCC8] bg-white text-[#5D3F4B] transition hover:border-[#8B1E3F] hover:text-[#8B1E3F] dark:border-[#322d3d] dark:bg-[#24212c] dark:text-[#c4bed0]"
            >
              <Minus className="h-3.5 w-3.5" />
            </button>
            <input
              type="number"
              min={1}
              max={200}
              value={dailyGoal}
              onChange={(e) => updateGoal(e.target.value)}
              aria-label="Daily outreach goal"
              className="h-9 w-16 rounded-xl border border-[#DFBCC8] bg-white text-center text-xs font-bold tabular-nums text-[#221016] outline-none focus:border-[#8B1E3F] dark:border-[#322d3d] dark:bg-[#24212c] dark:text-[#f5f3f7]"
            />
            <button
              type="button"
              onClick={() => updateGoal(dailyGoal + 1)}
              aria-label="Increase daily outreach goal"
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#DFBCC8] bg-white text-[#5D3F4B] transition hover:border-[#8B1E3F] hover:text-[#8B1E3F] dark:border-[#322d3d] dark:bg-[#24212c] dark:text-[#c4bed0]"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Default Leads Per Page */}
        <div className="flex flex-col justify-between gap-3 rounded-xl border border-[#F0D5DC] bg-[#FBF4F6] p-4 dark:border-[#322d3d] dark:bg-[#141318]/70 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-[#8B1E3F] ring-1 ring-[#F0D5DC] dark:bg-[#24212c] dark:text-[#F7B5C3] dark:ring-[#322d3d]">
              <Layers className="h-4 w-4" />
            </div>
            <div>
              <div className="text-xs font-bold text-[#221016] dark:text-[#f5f3f7]">
                Default Leads Per Page
              </div>
              <div className="text-[11px] text-[#6E4E58] dark:text-[#c4bed0]">
                Preferred row density on the Leads workspace
              </div>
            </div>
          </div>

          <div className="inline-flex rounded-xl border border-[#E5C8D3] bg-white p-1 dark:border-[#322d3d] dark:bg-[#24212c]">
            {[25, 50, 100].map((size) => (
              <button
                key={size}
                type="button"
                onClick={() => handlePageSizeChange(size)}
                className={[
                  'rounded-lg px-3 py-1.5 text-xs font-semibold tabular-nums transition',
                  pageSize === size
                    ? 'bg-[#8B1E3F] text-white'
                    : 'text-[#5D3F4B] hover:text-[#8B1E3F] dark:text-[#c4bed0]',
                ].join(' ')}
              >
                {size}
              </button>
            ))}
          </div>
        </div>

        {/* Default Website Filter on Search */}
        <div className="flex flex-col justify-between gap-3 rounded-xl border border-[#F0D5DC] bg-[#FBF4F6] p-4 dark:border-[#322d3d] dark:bg-[#141318]/70 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-[#8B1E3F] ring-1 ring-[#F0D5DC] dark:bg-[#24212c] dark:text-[#F7B5C3] dark:ring-[#322d3d]">
              <Globe className="h-4 w-4" />
            </div>
            <div>
              <div className="text-xs font-bold text-[#221016] dark:text-[#f5f3f7]">
                Default Website Filter on Search
              </div>
              <div className="text-[11px] text-[#6E4E58] dark:text-[#c4bed0]">
                Auto-follow active mode ({autoModePreview}) or start on All
              </div>
            </div>
          </div>

          <div className="inline-flex rounded-xl border border-[#E5C8D3] bg-white p-1 dark:border-[#322d3d] dark:bg-[#24212c]">
            {[
              { id: 'auto', label: 'Auto-follow Mode' },
              { id: 'all', label: 'All' },
            ].map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => handleWebsiteDefaultChange(opt.id)}
                className={[
                  'rounded-lg px-3 py-1.5 text-xs font-semibold transition',
                  websiteDefault === opt.id
                    ? 'bg-[#8B1E3F] text-white'
                    : 'text-[#5D3F4B] hover:text-[#8B1E3F] dark:text-[#c4bed0]',
                ].join(' ')}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </motion.section>
  );
}
