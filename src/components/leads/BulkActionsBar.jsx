import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { BookmarkPlus, CheckSquare, ChevronDown, Download, Plus, X } from 'lucide-react';
import { LEAD_STATUSES } from '../../data/mockLeads';

export default function BulkActionsBar({
  selectedCount,
  savedLists,
  onBulkStatus,
  onBulkAddToList,
  onCreateListAndAdd,
  onExportSelected,
  onClearSelection,
  isBusy = false,
}) {
  const [statusMenuOpen, setStatusMenuOpen] = useState(false);
  const [listMenuOpen, setListMenuOpen] = useState(false);
  const [newListName, setNewListName] = useState('');
  const barRef = useRef(null);

  useEffect(() => {
    const handleOutside = (e) => {
      if (barRef.current && !barRef.current.contains(e.target)) {
        setStatusMenuOpen(false);
        setListMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const handleCreateSubmit = async (e) => {
    e.preventDefault();
    const trimmed = newListName.trim();
    if (!trimmed) return;
    await onCreateListAndAdd(trimmed);
    setNewListName('');
    setListMenuOpen(false);
  };

  return (
    <AnimatePresence>
      {selectedCount > 0 && (
        <motion.div
          ref={barRef}
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 18 }}
          transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
          className="sticky bottom-4 z-30 mx-auto mt-3 flex w-full max-w-4xl flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#8B1E3F]/40 bg-[#2E0B16] px-4 py-3 text-white shadow-[0_14px_36px_rgba(46,11,22,0.45)] dark:border-[#F7B5C3]/30 dark:bg-[#1c1a22]"
        >
          {/* Selected Count */}
          <div className="flex items-center gap-2.5">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#8B1E3F] text-[#F7B5C3]">
              <CheckSquare className="h-4 w-4" />
            </span>
            <span className="text-xs font-bold tabular-nums sm:text-sm">
              {selectedCount} lead{selectedCount === 1 ? '' : 's'} selected
            </span>
          </div>

          {/* Actions */}
          <div className="flex flex-wrap items-center gap-2">
            {/* Set Status Dropdown */}
            <div className="relative">
              <button
                type="button"
                disabled={isBusy}
                onClick={() => {
                  setStatusMenuOpen((o) => !o);
                  setListMenuOpen(false);
                }}
                className="inline-flex h-8 items-center gap-1.5 rounded-xl border border-white/15 bg-white/10 px-3 text-xs font-semibold text-white transition hover:bg-white/20 disabled:opacity-50"
              >
                <span>Set Status</span>
                <ChevronDown className="h-3.5 w-3.5 opacity-80" />
              </button>

              {statusMenuOpen && (
                <div className="absolute bottom-full left-0 mb-2 w-40 rounded-xl border border-[#F0D5DC] bg-white p-1 text-[#221016] shadow-xl dark:border-[#322d3d] dark:bg-[#1c1a22] dark:text-[#f5f3f7]">
                  {LEAD_STATUSES.map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => {
                        setStatusMenuOpen(false);
                        onBulkStatus(st);
                      }}
                      className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs font-medium transition hover:bg-[#FDF2F4] hover:text-[#8B1E3F] dark:hover:bg-[#24212c] dark:hover:text-[#F7B5C3]"
                    >
                      <span
                        className="h-2 w-2 rounded-full"
                        style={{
                          backgroundColor:
                            st === 'New Lead'
                              ? '#8B1E3F'
                              : st === 'Contacted'
                              ? '#5B21B6'
                              : '#92400E',
                        }}
                      />
                      <span>{st}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Add to Saved List Dropdown */}
            <div className="relative">
              <button
                type="button"
                disabled={isBusy}
                onClick={() => {
                  setListMenuOpen((o) => !o);
                  setStatusMenuOpen(false);
                }}
                className="inline-flex h-8 items-center gap-1.5 rounded-xl border border-white/15 bg-white/10 px-3 text-xs font-semibold text-white transition hover:bg-white/20 disabled:opacity-50"
              >
                <BookmarkPlus className="h-3.5 w-3.5 text-[#F7B5C3]" />
                <span>Add to Saved List</span>
                <ChevronDown className="h-3.5 w-3.5 opacity-80" />
              </button>

              {listMenuOpen && (
                <div className="absolute bottom-full left-0 mb-2 w-56 rounded-xl border border-[#F0D5DC] bg-white p-1.5 text-[#221016] shadow-xl dark:border-[#322d3d] dark:bg-[#1c1a22] dark:text-[#f5f3f7]">
                  {savedLists.length > 0 ? (
                    <div className="max-h-40 space-y-0.5 overflow-y-auto">
                      {savedLists.map((list) => (
                        <button
                          key={list.id}
                          type="button"
                          onClick={() => {
                            setListMenuOpen(false);
                            onBulkAddToList(list);
                          }}
                          className="flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-xs font-medium transition hover:bg-[#FDF2F4] hover:text-[#8B1E3F] dark:hover:bg-[#24212c] dark:hover:text-[#F7B5C3]"
                        >
                          <span className="truncate">{list.name}</span>
                          <span className="text-[10px] tabular-nums opacity-60">
                            {list.leadIds?.length ?? 0}
                          </span>
                        </button>
                      ))}
                    </div>
                  ) : (
                    <div className="px-2.5 py-1.5 text-[11px] text-[#6E4E58] dark:text-[#c4bed0]">
                      No saved lists yet
                    </div>
                  )}

                  <form
                    onSubmit={handleCreateSubmit}
                    className="mt-1.5 flex items-center gap-1 border-t border-[#F0D5DC] pt-1.5 dark:border-[#322d3d]"
                  >
                    <input
                      type="text"
                      value={newListName}
                      onChange={(e) => setNewListName(e.target.value)}
                      placeholder="New list name..."
                      className="min-w-0 flex-1 rounded-lg border border-[#E5C8D3] bg-[#FBF4F6] px-2 py-1 text-[11px] outline-none focus:border-[#8B1E3F] dark:border-[#322d3d] dark:bg-[#24212c]"
                    />
                    <button
                      type="submit"
                      disabled={!newListName.trim()}
                      className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-[#8B1E3F] text-white disabled:opacity-40"
                      aria-label="Create list and add selected leads"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </form>
                </div>
              )}
            </div>

            {/* Export Selected CSV */}
            <button
              type="button"
              disabled={isBusy}
              onClick={onExportSelected}
              className="inline-flex h-8 items-center gap-1.5 rounded-xl bg-gradient-to-b from-[#AD2B52] to-[#731633] px-3 text-xs font-semibold text-white shadow-sm transition hover:brightness-110 disabled:opacity-50"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Export Selected CSV</span>
            </button>

            {/* Clear Selection */}
            <button
              type="button"
              onClick={onClearSelection}
              aria-label="Clear selected leads"
              className="inline-flex h-8 items-center gap-1 rounded-xl border border-white/15 px-2.5 text-xs font-medium text-white/80 transition hover:bg-white/10 hover:text-white"
            >
              <X className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Clear</span>
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
