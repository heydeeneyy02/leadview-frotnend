import { motion } from 'framer-motion';
import {
  ArrowRight,
  Check,
  Clock,
  Mail,
  MapPin,
  RotateCcw,
  Star,
  Trash2,
} from 'lucide-react';
import { CategoryBadgeIcon } from '../../utils/categoryIcons';
import { SCORING_MODES } from '../../utils/scoring';

function formatWebsiteLabel(filter) {
  if (filter === 'no_website') return 'No Website';
  if (filter === 'has_website') return 'Has Website';
  return 'All Websites';
}

function formatRunDate(item) {
  if (!item.createdAt) return item.timestamp || 'Just now';
  const date = new Date(item.createdAt);
  if (Number.isNaN(date.getTime())) return item.timestamp || 'Just now';
  const timeStr = date.toLocaleTimeString([], {
    hour: 'numeric',
    minute: '2-digit',
  });
  const now = new Date();
  const isToday =
    date.getFullYear() === now.getFullYear() &&
    date.getMonth() === now.getMonth() &&
    date.getDate() === now.getDate();

  if (isToday) return `Today, ${timeStr}`;
  return `${date.toLocaleDateString([], {
    month: 'short',
    day: 'numeric',
  })}, ${timeStr}`;
}

export default function HistoryTimelineCard({
  item,
  index,
  scoringMode,
  isSelected = false,
  compareDisabled = false,
  onToggleCompare,
  onViewInLeads,
  onRerun,
  onDelete,
}) {
  const categoryLabel =
    item.businessType === 'All' ? 'All Categories' : item.businessType;

  const inferredMode =
    item.websiteFilter === 'has_website'
      ? SCORING_MODES.AGENCY_SEO
      : item.websiteFilter === 'no_website'
      ? SCORING_MODES.WEB_DESIGNER
      : scoringMode;

  const modeLabel =
    inferredMode === SCORING_MODES.AGENCY_SEO
      ? 'Agency by SEO Mode'
      : 'Web Designer Mode';

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.97 }}
      transition={{
        duration: 0.25,
        delay: Math.min(index * 0.04, 0.24),
        ease: [0.16, 1, 0.3, 1],
      }}
      className={[
        'flex flex-col justify-between gap-4 rounded-2xl border bg-white p-4 shadow-[0_1px_2px_rgba(46,11,22,0.04),0_6px_20px_rgba(46,11,22,0.04)] transition dark:bg-[#1c1a22] dark:shadow-[0_4px_24px_rgba(0,0,0,0.35)] lg:flex-row lg:items-center',
        isSelected
          ? 'border-[#8B1E3F] ring-2 ring-[#8B1E3F]/20 dark:border-[#F7B5C3] dark:ring-[#F7B5C3]/20'
          : 'border-[#E5C8D3] hover:border-[#C995A7] dark:border-[#322d3d] dark:hover:border-[#6E263D]',
      ].join(' ')}
    >
      {/* Left: Checkbox, Query, Location, Filters */}
      <div className="min-w-0 flex-1 space-y-2">
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            disabled={compareDisabled && !isSelected}
            onClick={() => onToggleCompare?.(item.id)}
            aria-label={`Select ${categoryLabel} scan to compare`}
            title={
              compareDisabled && !isSelected
                ? 'Maximum 2 scans can be compared at once'
                : 'Select to compare'
            }
            className={[
              'flex h-4 w-4 shrink-0 items-center justify-center rounded border transition disabled:cursor-not-allowed disabled:opacity-40',
              isSelected
                ? 'border-[#8B1E3F] bg-[#8B1E3F] text-white'
                : 'border-[#C995A7] bg-white hover:border-[#8B1E3F] dark:border-[#4A2030] dark:bg-[#141318]',
            ].join(' ')}
          >
            {isSelected && <Check className="h-3 w-3" />}
          </button>

          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#FDF2F4] text-[#8B1E3F] ring-1 ring-[#F7B5C3] dark:bg-[#24212c] dark:text-[#F7B5C3] dark:ring-[#322d3d]">
            <CategoryBadgeIcon category={item.businessType} className="h-4 w-4" />
          </div>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm font-bold text-[#221016] dark:text-[#f5f3f7]">
                {categoryLabel}
              </span>

              {(item.cities?.length > 0 ? item.cities : ['All Cities']).map(
                (city) => (
                  <span
                    key={city}
                    className="inline-flex items-center gap-1 rounded-full border border-[#F7B5C3] bg-[#FDF2F4] px-2.5 py-0.5 text-[11px] font-semibold text-[#8B1E3F] dark:border-[#6E263D] dark:bg-[#3A1422] dark:text-[#F7B5C3]"
                  >
                    <MapPin className="h-2.5 w-2.5" />
                    {city}
                  </span>
                )
              )}
            </div>

            <div className="mt-1 flex items-center gap-1.5 text-[11px] text-[#6E4E58] dark:text-[#c4bed0]">
              <Clock className="h-3 w-3 shrink-0" />
              <span>{formatRunDate(item)}</span>
            </div>
          </div>
        </div>

        {/* Filter Chips + Mode Badge */}
        <div className="flex flex-wrap items-center gap-1.5 pt-0.5 text-[11px]">
          <span className="inline-flex items-center gap-1 rounded-lg border border-[#F0D5DC] bg-[#FBF4F6] px-2 py-0.5 font-medium text-[#5D3F4B] dark:border-[#322d3d] dark:bg-[#141318] dark:text-[#c4bed0]">
            <Star className="h-3 w-3 fill-[#C89B6D] text-[#C89B6D]" />
            {item.minRating > 0 ? `${item.minRating}+ Rating` : 'Any Rating'}
          </span>

          <span className="rounded-lg border border-[#F0D5DC] bg-[#FBF4F6] px-2 py-0.5 font-medium tabular-nums text-[#5D3F4B] dark:border-[#322d3d] dark:bg-[#141318] dark:text-[#c4bed0]">
            Reviews: {item.reviewsRange?.[0] ?? 0}-
            {(item.reviewsRange?.[1] ?? 300) >= 300
              ? 'Unlimited'
              : item.reviewsRange[1]}
          </span>

          <span className="rounded-lg border border-[#F0D5DC] bg-[#FBF4F6] px-2 py-0.5 font-medium text-[#5D3F4B] dark:border-[#322d3d] dark:bg-[#141318] dark:text-[#c4bed0]">
            {formatWebsiteLabel(item.websiteFilter)}
          </span>

          <span className="rounded-lg border border-[#E5C8D3] bg-white px-2 py-0.5 font-semibold text-[#8B1E3F] dark:border-[#6E263D] dark:bg-[#24212c] dark:text-[#F7B5C3]">
            {modeLabel}
          </span>
        </div>
      </div>

      {/* Right: Results Summary + Actions */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#F0D5DC]/70 pt-3 dark:border-[#322d3d] lg:border-t-0 lg:pt-0">
        <div className="flex items-center gap-3 text-xs tabular-nums">
          <div className="text-center">
            <div className="font-bold text-[#221016] dark:text-[#f5f3f7]">
              {item.matched ?? 0}
            </div>
            <div className="text-[10px] text-[#6E4E58] dark:text-[#c4bed0]">
              Found
            </div>
          </div>
          <div className="h-6 w-px bg-[#F0D5DC] dark:bg-[#322d3d]" />
          <div className="text-center">
            <div className="font-bold text-[#8B1E3F] dark:text-[#F7B5C3]">
              {item.newCount ?? 0}
            </div>
            <div className="text-[10px] text-[#6E4E58] dark:text-[#c4bed0]">
              New
            </div>
          </div>
          <div className="h-6 w-px bg-[#F0D5DC] dark:bg-[#322d3d]" />
          <div className="text-center">
            <div className="inline-flex items-center gap-1 font-bold text-[#047857] dark:text-[#34D399]">
              <Mail className="h-3 w-3" />
              {item.emailsFound ?? 0}
            </div>
            <div className="text-[10px] text-[#6E4E58] dark:text-[#c4bed0]">
              Emails
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onViewInLeads(item)}
            className="inline-flex h-9 items-center gap-1 rounded-xl border border-[#DFBCC8] bg-white px-3 text-xs font-semibold text-[#8B1E3F] transition hover:border-[#8B1E3F] hover:bg-[#FDF2F4] dark:border-[#4A2030] dark:bg-[#24212c] dark:text-[#F7B5C3]"
          >
            <span>View in Leads</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={() => onRerun(item)}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-gradient-to-b from-[#AD2B52] to-[#731633] px-3.5 text-xs font-semibold text-white shadow-sm transition hover:brightness-110"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Re-run</span>
          </button>

          <button
            type="button"
            onClick={() => onDelete(item.id)}
            aria-label="Delete search history entry"
            title="Delete log"
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#F0D5DC] bg-white text-[#6E4E58] transition hover:border-[#DC2626]/40 hover:bg-[#FEF2F2] hover:text-[#DC2626] dark:border-[#322d3d] dark:bg-[#141318] dark:text-[#c4bed0] dark:hover:bg-[#3A1422] dark:hover:text-[#FCA5A5]"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </motion.div>
  );
}
