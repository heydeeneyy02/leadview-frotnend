import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Check, Plus, Search, X } from 'lucide-react';
import ScoreRing from '../dashboard/ScoreRing';

export default function QuickAddLeadsModal({
  open,
  list,
  allLeads,
  existingLeadIds,
  onClose,
  onAddLeads,
}) {
  const [query, setQuery] = useState('');
  const [selectedIds, setSelectedIds] = useState(() => new Set());
  const [isAdding, setIsAdding] = useState(false);
  const navigate = useNavigate();

  const candidates = useMemo(() => {
    const existingSet = new Set(existingLeadIds || []);
    const q = query.trim().toLowerCase();
    return allLeads.filter((lead) => {
      if (existingSet.has(lead.id)) return false;
      if (!q) return true;
      return [lead.company, lead.category, lead.city, lead.area]
        .join(' ')
        .toLowerCase()
        .includes(q);
    });
  }, [allLeads, existingLeadIds, query]);

  const toggleOne = (id) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleConfirm = async () => {
    if (selectedIds.size === 0 || isAdding) return;
    setIsAdding(true);
    try {
      await onAddLeads(Array.from(selectedIds));
      setSelectedIds(new Set());
      onClose();
    } finally {
      setIsAdding(false);
    }
  };

  return (
    <AnimatePresence>
      {open && list && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#221016]/50 backdrop-blur-[2px]"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.2 }}
            role="dialog"
            aria-modal="true"
            className="relative z-10 flex max-h-[85vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-[#E5C8D3] bg-white shadow-2xl dark:border-[#322d3d] dark:bg-[#1c1a22]"
          >
            <div className="flex items-start justify-between gap-3 border-b border-[#F0D5DC] px-6 py-4 dark:border-[#322d3d]">
              <div>
                <h3 className="text-base font-bold text-[#221016] dark:text-[#f5f3f7]">
                  Add Leads to &ldquo;{list.name}&rdquo;
                </h3>
                <p className="mt-0.5 text-xs text-[#6E4E58] dark:text-[#c4bed0]">
                  Select leads below or manage bulk imports from the Leads table.
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close modal"
                className="rounded-lg p-1.5 text-[#6E4E58] transition hover:bg-[#FDF2F4] hover:text-[#8B1E3F] dark:text-[#c4bed0] dark:hover:bg-[#24212c]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="border-b border-[#F0D5DC] px-6 py-3 dark:border-[#322d3d]">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#6E4E58] dark:text-[#c4bed0]" />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search available leads by company, category, or city..."
                  className="h-9 w-full rounded-xl border border-[#F0D5DC] bg-[#FBF4F6] pl-8 pr-3 text-xs text-[#221016] outline-none focus:border-[#8B1E3F] dark:border-[#322d3d] dark:bg-[#24212c] dark:text-[#f5f3f7]"
                />
              </div>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-3">
              {candidates.length === 0 ? (
                <div className="py-10 text-center text-xs text-[#6E4E58] dark:text-[#c4bed0]">
                  No available leads to add.
                </div>
              ) : (
                <div className="divide-y divide-[#F0D5DC]/60 dark:divide-[#322d3d]/70">
                  {candidates.slice(0, 60).map((lead) => {
                    const checked = selectedIds.has(lead.id);
                    return (
                      <button
                        key={lead.id}
                        type="button"
                        onClick={() => toggleOne(lead.id)}
                        className="flex w-full items-center justify-between gap-3 py-2.5 text-left transition hover:bg-[#FDF2F4]/50 dark:hover:bg-[#24212c]/50"
                      >
                        <div className="flex items-center gap-3">
                          <span
                            className={[
                              'flex h-4 w-4 shrink-0 items-center justify-center rounded border transition',
                              checked
                                ? 'border-[#8B1E3F] bg-[#8B1E3F] text-white'
                                : 'border-[#C995A7] bg-white dark:border-[#4A2030] dark:bg-[#1c1a22]',
                            ].join(' ')}
                          >
                            {checked && <Check className="h-3 w-3" />}
                          </span>
                          <ScoreRing score={lead.score} />
                          <div>
                            <div className="text-xs font-bold text-[#221016] dark:text-[#f5f3f7]">
                              {lead.company}
                            </div>
                            <div className="text-[11px] text-[#6E4E58] dark:text-[#c4bed0]">
                              {lead.category} • {lead.area ? `${lead.area}, ` : ''}
                              {lead.city}
                            </div>
                          </div>
                        </div>

                        <span className="text-[11px] font-medium text-[#5D3F4B] dark:text-[#c4bed0]">
                          {lead.status}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#F0D5DC] px-6 py-3.5 dark:border-[#322d3d]">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  navigate('/leads');
                }}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#8B1E3F] hover:underline dark:text-[#F7B5C3]"
              >
                <span>Browse all in Leads</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="h-9 rounded-xl border border-[#DFBCC8] bg-white px-4 text-xs font-semibold text-[#5D3F4B] dark:border-[#322d3d] dark:bg-[#24212c] dark:text-[#c4bed0]"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={selectedIds.size === 0 || isAdding}
                  onClick={handleConfirm}
                  className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-gradient-to-b from-[#AD2B52] to-[#731633] px-4 text-xs font-semibold text-white shadow-sm transition hover:brightness-110 disabled:opacity-50"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>
                    {isAdding
                      ? 'Adding...'
                      : `Add ${selectedIds.size} Lead${selectedIds.size === 1 ? '' : 's'}`}
                  </span>
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
