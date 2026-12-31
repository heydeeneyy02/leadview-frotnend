import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Bookmark, Check, X } from 'lucide-react';

export const LIST_COLOR_ACCENTS = [
  { id: 'rose', label: 'Deep Rose', dot: '#8B1E3F', pill: 'bg-[#FCE7EC] text-[#8B1E3F] border-[#F7B5C3] dark:bg-[#3A1422] dark:text-[#F7B5C3] dark:border-[#6E263D]' },
  { id: 'emerald', label: 'Emerald', dot: '#059669', pill: 'bg-[#ECFDF5] text-[#047857] border-[#A7F3D0] dark:bg-[#0E261E] dark:text-[#34D399] dark:border-[#10B981]/30' },
  { id: 'amber', label: 'Amber', dot: '#D97706', pill: 'bg-[#FEF3C7] text-[#92400E] border-[#FDE68A] dark:bg-[#352410] dark:text-[#FCD34D] dark:border-[#63431B]' },
  { id: 'violet', label: 'Violet', dot: '#6D28D9', pill: 'bg-[#EDE9FE] text-[#5B21B6] border-[#DDD6FE] dark:bg-[#251A3E] dark:text-[#C4B5FD] dark:border-[#433070]' },
];

export default function ListFormModal({
  open,
  mode = 'create',
  initialValues = null,
  onClose,
  onSubmit,
}) {
  const [name, setName] = useState(initialValues?.name || '');
  const [description, setDescription] = useState(initialValues?.description || '');
  const [colorId, setColorId] = useState(initialValues?.colorId || 'rose');
  const [isSaving, setIsSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim() || isSaving) return;
    setIsSaving(true);
    try {
      await onSubmit({
        name: name.trim(),
        description: description.trim(),
        colorId,
      });
      onClose();
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <AnimatePresence>
      {open && (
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
            aria-labelledby="list-modal-title"
            className="relative z-10 w-full max-w-md rounded-2xl border border-[#E5C8D3] bg-white p-6 shadow-2xl dark:border-[#322d3d] dark:bg-[#1c1a22]"
          >
            <div className="flex items-start justify-between gap-3 border-b border-[#F0D5DC] pb-4 dark:border-[#322d3d]">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#FDF2F4] text-[#8B1E3F] ring-1 ring-[#F7B5C3] dark:bg-[#24212c] dark:text-[#F7B5C3] dark:ring-[#322d3d]">
                  <Bookmark className="h-4 w-4" />
                </div>
                <div>
                  <h3
                    id="list-modal-title"
                    className="text-base font-bold text-[#221016] dark:text-[#f5f3f7]"
                  >
                    {mode === 'rename' ? 'Rename Saved List' : 'Create New List'}
                  </h3>
                  <p className="text-xs text-[#6E4E58] dark:text-[#c4bed0]">
                    Organize high-intent prospects into a focused outreach campaign.
                  </p>
                </div>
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

            <form onSubmit={handleSubmit} className="mt-4 space-y-4">
              <div>
                <label
                  htmlFor="saved-list-name"
                  className="mb-1.5 block text-xs font-semibold text-[#221016] dark:text-[#f5f3f7]"
                >
                  List Name <span className="text-[#8B1E3F] dark:text-[#F7B5C3]">*</span>
                </label>
                <input
                  id="saved-list-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Chennai Dental Hot Leads"
                  required
                  autoFocus
                  className="h-10 w-full rounded-xl border border-[#DFBCC8] bg-white px-3 text-xs text-[#221016] outline-none transition focus:border-[#8B1E3F] focus:ring-2 focus:ring-[#8B1E3F]/15 dark:border-[#322d3d] dark:bg-[#24212c] dark:text-[#f5f3f7] dark:focus:border-[#F7B5C3]"
                />
              </div>

              <div>
                <label
                  htmlFor="saved-list-desc"
                  className="mb-1.5 block text-xs font-semibold text-[#221016] dark:text-[#f5f3f7]"
                >
                  Short Description / Campaign Note
                </label>
                <textarea
                  id="saved-list-desc"
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="e.g. Clinics with 100+ reviews missing a website - pitch redesign"
                  className="w-full rounded-xl border border-[#DFBCC8] bg-white px-3 py-2 text-xs text-[#221016] outline-none transition focus:border-[#8B1E3F] focus:ring-2 focus:ring-[#8B1E3F]/15 dark:border-[#322d3d] dark:bg-[#24212c] dark:text-[#f5f3f7] dark:focus:border-[#F7B5C3]"
                />
              </div>

              <div>
                <span className="mb-1.5 block text-xs font-semibold text-[#221016] dark:text-[#f5f3f7]">
                  Color Accent Tag
                </span>
                <div className="flex flex-wrap gap-2">
                  {LIST_COLOR_ACCENTS.map((accent) => {
                    const active = colorId === accent.id;
                    return (
                      <button
                        key={accent.id}
                        type="button"
                        onClick={() => setColorId(accent.id)}
                        className={[
                          'inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition',
                          active
                            ? 'border-[#8B1E3F] bg-[#FDF2F4] text-[#8B1E3F] ring-1 ring-[#8B1E3F]/20 dark:border-[#F7B5C3] dark:bg-[#24212c] dark:text-[#F7B5C3]'
                            : 'border-[#E5C8D3] bg-white text-[#5D3F4B] hover:border-[#C995A7] dark:border-[#322d3d] dark:bg-[#141318] dark:text-[#c4bed0]',
                        ].join(' ')}
                      >
                        <span
                          className="h-2.5 w-2.5 rounded-full"
                          style={{ backgroundColor: accent.dot }}
                        />
                        <span>{accent.label}</span>
                        {active && <Check className="h-3 w-3" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="h-10 rounded-xl border border-[#DFBCC8] bg-white px-4 text-xs font-semibold text-[#5D3F4B] transition hover:bg-[#FDF2F4] dark:border-[#322d3d] dark:bg-[#24212c] dark:text-[#c4bed0]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!name.trim() || isSaving}
                  className="inline-flex h-10 items-center gap-2 rounded-xl bg-gradient-to-b from-[#AD2B52] to-[#731633] px-5 text-xs font-semibold text-white shadow-[0_6px_16px_-4px_rgba(139,30,63,0.42)] transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {isSaving
                    ? 'Saving...'
                    : mode === 'rename'
                    ? 'Save Changes'
                    : 'Create List'}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
