import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Bookmark,
  Download,
  Flame,
  Mail,
  Pencil,
  Trash2,
  Users,
} from 'lucide-react';
import { LIST_COLOR_ACCENTS } from './ListFormModal';

export default function SavedListCard({
  list,
  listLeads,
  index,
  onOpen,
  onExport,
  onRename,
  onDelete,
}) {
  const [confirmDelete, setConfirmDelete] = useState(false);

  const hotCount = listLeads.filter((l) => l.score >= 85).length;
  const emailCount = listLeads.filter((l) => Boolean(l.email)).length;
  const contactedCount = listLeads.filter(
    (l) => l.status === 'Contacted' || l.status === 'Follow Up'
  ).length;
  const completionPct =
    listLeads.length > 0
      ? Math.round((contactedCount / listLeads.length) * 100)
      : 0;

  const accent =
    LIST_COLOR_ACCENTS.find((c) => c.id === list.colorId) ||
    LIST_COLOR_ACCENTS[0];

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{
        duration: 0.28,
        delay: Math.min(index * 0.05, 0.25),
        ease: [0.16, 1, 0.3, 1],
      }}
      className="flex flex-col justify-between rounded-2xl border border-[#E5C8D3] bg-white p-5 shadow-[0_1px_2px_rgba(46,11,22,0.04),0_6px_20px_rgba(46,11,22,0.04)] transition hover:border-[#C995A7] dark:border-[#322d3d] dark:bg-[#1c1a22] dark:shadow-[0_4px_24px_rgba(0,0,0,0.35)] dark:hover:border-[#6E263D]"
    >
      <div>
        {/* Card Header */}
        <div className="flex items-start justify-between gap-2">
          <div className="flex min-w-0 items-start gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#FDF2F4] text-[#8B1E3F] ring-1 ring-[#F7B5C3] dark:bg-[#24212c] dark:text-[#F7B5C3] dark:ring-[#322d3d]">
              <Bookmark className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span
                  className="h-2 w-2 shrink-0 rounded-full"
                  style={{ backgroundColor: accent.dot }}
                />
                <h3 className="truncate text-sm font-bold text-[#221016] dark:text-[#f5f3f7]">
                  {list.name}
                </h3>
              </div>
              <p className="mt-0.5 text-[11px] text-[#6E4E58] dark:text-[#c4bed0]">
                Created {list.createdAt}
              </p>
            </div>
          </div>

          <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#FDF2F4] px-2.5 py-0.5 text-xs font-bold tabular-nums text-[#8B1E3F] ring-1 ring-[#F7B5C3] dark:bg-[#24212c] dark:text-[#F7B5C3] dark:ring-[#322d3d]">
            <Users className="h-3 w-3" />
            {listLeads.length}
          </span>
        </div>

        {/* Description */}
        <p className="mt-3 line-clamp-2 min-h-[32px] text-xs text-[#5D3F4B] dark:text-[#c4bed0]">
          {list.description || 'Curated outreach prospect list.'}
        </p>

        {/* Mini Breakdown */}
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1 rounded-full bg-[#FCE7EC] px-2.5 py-0.5 text-[11px] font-semibold tabular-nums text-[#8B1E3F] dark:bg-[#3A1422] dark:text-[#F7B5C3]">
            <Flame className="h-3 w-3" />
            {hotCount} HOT
          </span>
          <span className="inline-flex items-center gap-1 rounded-full bg-[#ECFDF5] px-2.5 py-0.5 text-[11px] font-semibold tabular-nums text-[#047857] dark:bg-[#0E261E] dark:text-[#34D399]">
            <Mail className="h-3 w-3" />
            {emailCount} Email{emailCount === 1 ? '' : 's'}
          </span>
        </div>

        {/* Outreach Progress Bar */}
        <div className="mt-4">
          <div className="mb-1 flex items-center justify-between text-[11px] font-medium">
            <span className="text-[#6E4E58] dark:text-[#c4bed0]">
              Outreach Progress
            </span>
            <span className="font-semibold tabular-nums text-[#221016] dark:text-[#f5f3f7]">
              {contactedCount}/{listLeads.length} ({completionPct}%)
            </span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#F6E9ED] dark:bg-[#24212c]">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#C44569] to-[#8B1E3F] transition-all duration-300"
              style={{ width: `${completionPct}%` }}
            />
          </div>
        </div>
      </div>

      {/* Quick Actions Footer */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#F0D5DC] pt-3 dark:border-[#322d3d]">
        <button
          type="button"
          onClick={onOpen}
          className="inline-flex items-center gap-1 text-xs font-bold text-[#8B1E3F] transition hover:text-[#6E1631] dark:text-[#F7B5C3] dark:hover:text-white"
        >
          <span>Open List</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </button>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={listLeads.length === 0}
            onClick={onExport}
            title="Export CSV"
            className="inline-flex h-8 items-center gap-1 rounded-lg border border-[#F0D5DC] bg-[#FBF4F6] px-2.5 text-[11px] font-semibold text-[#8B1E3F] transition hover:border-[#F7B5C3] hover:bg-[#FDF2F4] disabled:cursor-not-allowed disabled:opacity-45 dark:border-[#322d3d] dark:bg-[#24212c] dark:text-[#F7B5C3]"
          >
            <Download className="h-3 w-3" />
            <span>Export CSV</span>
          </button>

          <button
            type="button"
            onClick={onRename}
            title="Rename list"
            aria-label={`Rename ${list.name}`}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#F0D5DC] bg-white text-[#5D3F4B] transition hover:border-[#8B1E3F] hover:text-[#8B1E3F] dark:border-[#322d3d] dark:bg-[#141318] dark:text-[#c4bed0] dark:hover:text-[#F7B5C3]"
          >
            <Pencil className="h-3.5 w-3.5" />
          </button>

          {confirmDelete ? (
            <button
              type="button"
              onClick={() => {
                setConfirmDelete(false);
                onDelete();
              }}
              onBlur={() => setConfirmDelete(false)}
              className="inline-flex h-8 items-center rounded-lg bg-[#DC2626] px-2.5 text-[11px] font-semibold text-white transition hover:bg-[#B91C1C]"
            >
              Confirm?
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              title="Delete list"
              aria-label={`Delete ${list.name}`}
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#F0D5DC] bg-white text-[#5D3F4B] transition hover:border-[#DC2626]/40 hover:bg-[#FEF2F2] hover:text-[#DC2626] dark:border-[#322d3d] dark:bg-[#141318] dark:text-[#c4bed0] dark:hover:bg-[#3A1422] dark:hover:text-[#FCA5A5]"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>
    </motion.div>
  );
}
