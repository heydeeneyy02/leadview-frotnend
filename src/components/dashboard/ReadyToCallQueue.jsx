import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, CheckCircle2, ChevronRight, Copy, Flame, Phone } from 'lucide-react';
import { useLeads } from '../../context/LeadContext';
import { CategoryBadgeIcon } from '../../utils/categoryIcons';
import ScoreRing from './ScoreRing';

export default function ReadyToCallQueue({ leads = [], onSelectLead }) {
  const { updateLeadStatus, showToast } = useLeads();
  const [copiedId, setCopiedId] = useState(null);

  const queue = useMemo(() => {
    return [...leads]
      .filter((l) => l.status === 'New Lead' && (l.displayScore ?? l.score) >= 85)
      .sort((a, b) => (b.displayScore ?? b.score) - (a.displayScore ?? a.score))
      .slice(0, 5);
  }, [leads]);

  const handleCopy = async (e, lead) => {
    e.stopPropagation();
    const valueToCopy = lead.phone || lead.email || '';
    if (!valueToCopy) {
      showToast('No phone or email available to copy.', 'error');
      return;
    }
    try {
      await navigator.clipboard.writeText(valueToCopy);
    } catch {
      // Clipboard fallback
    }
    setCopiedId(lead.id);
    showToast(`Copied ${lead.phone ? 'phone' : 'email'} for ${lead.company}.`, 'success');
    setTimeout(() => setCopiedId((curr) => (curr === lead.id ? null : curr)), 1600);
  };

  const handleMarkContacted = (e, lead) => {
    e.stopPropagation();
    updateLeadStatus(lead.id, 'Contacted');
    showToast(`${lead.company} marked as Contacted.`, 'success');
  };

  return (
    <motion.section
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.42, delay: 0.3 }}
      aria-label="Ready to Call Queue"
      className="flex h-full flex-col rounded-2xl border border-[#E5C8D3] bg-white p-5 shadow-[0_1px_2px_rgba(57,13,28,0.05),0_8px_24px_rgba(57,13,28,0.05)] dark:border-[#322d3d] dark:bg-[#1c1a22] dark:shadow-[0_4px_24px_rgba(0,0,0,0.35)]"
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#FCE7EC] text-[#8B1E3F] dark:bg-[#3A1422] dark:text-[#F7B5C3]">
            <Flame className="h-4 w-4" />
          </div>
          <div>
            <h3 className="text-base font-bold text-[#221016] dark:text-[#f5f3f7]">
              Ready to Call Queue
            </h3>
            <p className="text-xs text-[#5D3F4B] dark:text-[#c4bed0]">
              Top 5 uncontacted HOT (85+) leads ready for immediate outreach
            </p>
          </div>
        </div>

        <span className="rounded-full bg-[#F9EDF1] px-2.5 py-1 text-[11px] font-bold tabular-nums text-[#8B1E3F] ring-1 ring-[#E9B9C9] dark:bg-[#2A1019] dark:text-[#F7B5C3] dark:ring-[#4A1C2D]">
          {queue.length} queued
        </span>
      </div>

      {queue.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center rounded-xl border border-dashed border-[#E5C8D3] py-10 text-center dark:border-[#322d3d]">
          <CheckCircle2 className="h-7 w-7 text-[#10B981]" />
          <p className="mt-2 text-xs font-semibold text-[#221016] dark:text-[#f5f3f7]">
            All HOT leads in this view are contacted!
          </p>
          <p className="mt-0.5 text-[11px] text-[#5D3F4B] dark:text-[#c4bed0]">
            Run a new search or widen your global filters to queue more prospects.
          </p>
        </div>
      ) : (
        <div className="space-y-2.5">
          <AnimatePresence initial={false}>
            {queue.map((lead) => {
              const scoreVal = lead.displayScore ?? lead.score;
              const isCopied = copiedId === lead.id;
              return (
                <motion.div
                  key={lead.id}
                  layout
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: 24, height: 0, marginBottom: 0 }}
                  transition={{ duration: 0.24, ease: 'easeOut' }}
                  onClick={() => onSelectLead?.(lead)}
                  className="group flex cursor-pointer flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E5C8D3]/85 bg-[#FBF4F6]/65 px-3.5 py-2.5 transition-colors hover:border-[#9E2049]/45 hover:bg-[#FDF2F4] dark:border-[#322d3d] dark:bg-[#141318]/60 dark:hover:border-[#F7B5C3]/40 dark:hover:bg-[#24212c]/80"
                >
                  <div className="flex min-w-0 flex-1 items-center gap-3">
                    <ScoreRing score={scoreVal} />
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white text-[#8B1E3F] ring-1 ring-[#E5C8D3] dark:bg-[#24212c] dark:text-[#F7B5C3] dark:ring-[#322d3d]">
                      <CategoryBadgeIcon category={lead.category} className="h-4 w-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-xs font-bold text-[#221016] dark:text-[#f5f3f7]">
                        {lead.company}
                      </div>
                      <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-[#5D3F4B] dark:text-[#c4bed0]">
                        <span>
                          {lead.category} • {lead.area ? `${lead.area}, ` : ''}
                          {lead.city}
                        </span>
                        {lead.phone && (
                          <span className="inline-flex items-center gap-1 font-mono text-[10px] tabular-nums text-[#221016] dark:text-[#f5f3f7]">
                            <Phone className="h-2.5 w-2.5 text-[#8B1E3F] dark:text-[#F7B5C3]" />
                            {lead.phone}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Quick Actions */}
                  <div className="flex shrink-0 items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
                    <button
                      type="button"
                      onClick={(e) => handleCopy(e, lead)}
                      title="Copy Phone / Email"
                      aria-label={`Copy contact for ${lead.company}`}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#E5C8D3] bg-white text-[#5D3F4B] transition hover:border-[#9E2049] hover:text-[#8B1E3F] dark:border-[#322d3d] dark:bg-[#1c1a22] dark:text-[#c4bed0] dark:hover:border-[#F7B5C3] dark:hover:text-[#F7B5C3]"
                    >
                      {isCopied ? (
                        <Check className="h-3.5 w-3.5 text-[#10B981]" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={(e) => handleMarkContacted(e, lead)}
                      title="Mark Contacted"
                      aria-label={`Mark ${lead.company} as Contacted`}
                      className="inline-flex h-8 items-center gap-1 rounded-lg bg-[#8B1E3F] px-2.5 text-[11px] font-semibold text-white transition hover:bg-[#6E1631] dark:bg-[#A8284F] dark:hover:bg-[#8B1E3F]"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      <span className="hidden sm:inline">Contacted</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onSelectLead?.(lead)}
                      title="Open Details"
                      aria-label={`Open details for ${lead.company}`}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#5D3F4B] transition hover:bg-white hover:text-[#8B1E3F] dark:text-[#c4bed0] dark:hover:bg-[#1c1a22] dark:hover:text-[#F7B5C3]"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}
    </motion.section>
  );
}
