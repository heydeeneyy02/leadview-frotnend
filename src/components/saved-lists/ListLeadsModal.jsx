import { AnimatePresence, motion } from 'framer-motion';
import { Download, Mail, Phone, X } from 'lucide-react';
import { exportLeadsToCsv } from '../../utils/exportCsv';
import ScoreRing from '../dashboard/ScoreRing';

export default function ListLeadsModal({ list, listLeads, onClose }) {
  return (
    <AnimatePresence>
      {list && (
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
            className="relative z-10 flex max-h-[85vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-[#E5C8D3] bg-white shadow-2xl dark:border-[#322d3d] dark:bg-[#1c1a22]"
          >
            <div className="flex items-start justify-between gap-3 border-b border-[#F0D5DC] px-6 py-4 dark:border-[#322d3d]">
              <div>
                <h3 className="text-base font-bold text-[#221016] dark:text-[#f5f3f7]">
                  {list.name}
                </h3>
                <p className="mt-0.5 text-xs text-[#6E4E58] dark:text-[#c4bed0]">
                  {listLeads.length} lead{listLeads.length === 1 ? '' : 's'} in this campaign list
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={listLeads.length === 0}
                  onClick={() =>
                    exportLeadsToCsv(
                      listLeads,
                      list.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')
                    )
                  }
                  className="inline-flex h-8 items-center gap-1.5 rounded-xl bg-gradient-to-b from-[#AD2B52] to-[#731633] px-3 text-xs font-semibold text-white shadow-xs transition hover:brightness-110 disabled:opacity-50"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Export CSV</span>
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close list modal"
                  className="rounded-lg p-1.5 text-[#6E4E58] transition hover:bg-[#FDF2F4] hover:text-[#8B1E3F] dark:text-[#c4bed0] dark:hover:bg-[#24212c]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-4">
              {listLeads.length === 0 ? (
                <div className="py-12 text-center text-xs text-[#6E4E58] dark:text-[#c4bed0]">
                  No leads assigned to this list yet. Use the Leads table bulk bar or Lead Detail Drawer to add leads.
                </div>
              ) : (
                <div className="divide-y divide-[#F0D5DC]/70 dark:divide-[#322d3d]/80">
                  {listLeads.map((lead) => (
                    <div
                      key={lead.id}
                      className="flex flex-wrap items-center justify-between gap-3 py-3"
                    >
                      <div className="flex items-center gap-3">
                        <ScoreRing score={lead.score} />
                        <div>
                          <div className="text-sm font-bold text-[#221016] dark:text-[#f5f3f7]">
                            {lead.company}
                          </div>
                          <div className="text-[11px] text-[#6E4E58] dark:text-[#c4bed0]">
                            {lead.category} • {lead.area ? `${lead.area}, ` : ''}
                            {lead.city}
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-4 text-xs">
                        <div className="space-y-0.5 text-right">
                          <div className="flex items-center justify-end gap-1 font-mono text-[11px] tabular-nums text-[#221016] dark:text-[#f5f3f7]">
                            <Phone className="h-3 w-3 opacity-60" />
                            <span>{lead.phone || 'No phone'}</span>
                          </div>
                          <div className="flex items-center justify-end gap-1 text-[11px] text-[#6E4E58] dark:text-[#c4bed0]">
                            <Mail className="h-3 w-3 opacity-60" />
                            <span>{lead.email || 'Not listed'}</span>
                          </div>
                        </div>

                        <span className="rounded-full border border-[#F7B5C3] bg-[#FDF2F4] px-2.5 py-0.5 text-[11px] font-semibold text-[#8B1E3F] dark:border-[#6E263D] dark:bg-[#24212c] dark:text-[#F7B5C3]">
                          {lead.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
