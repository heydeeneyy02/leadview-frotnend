import { motion } from 'framer-motion';
import { Download, FileSpreadsheet, Plus, X } from 'lucide-react';
import { SCORING_MODES } from '../../utils/scoring';

export default function ExportHistoryTable({
  logs,
  scoringMode,
  onRedownload,
  onDeleteLog,
  onOpenBuilder,
}) {
  const defaultModeLabel =
    scoringMode === SCORING_MODES.AGENCY_SEO
      ? 'Agency by SEO Mode'
      : 'Web Designer Mode';

  return (
    <motion.section
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.32, delay: 0.14, ease: [0.16, 1, 0.3, 1] }}
      className="rounded-2xl border border-[#E5C8D3] bg-white shadow-[0_1px_2px_rgba(57,13,28,0.04),0_8px_24px_rgba(57,13,28,0.04)] dark:border-[#322d3d] dark:bg-[#1c1a22] dark:shadow-[0_4px_24px_rgba(0,0,0,0.35)]"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#F0D5DC] px-5 py-4 dark:border-[#322d3d]">
        <div>
          <h3 className="text-base font-bold text-[#221016] dark:text-[#f5f3f7]">
            Export History
          </h3>
          <p className="mt-0.5 text-xs text-[#6E4E58] dark:text-[#c4bed0]">
            Re-download past CSV reports or remove older logs from your view.
          </p>
        </div>
        <span className="rounded-full bg-[#FDF2F4] px-2.5 py-0.5 text-xs font-bold tabular-nums text-[#8B1E3F] ring-1 ring-[#F7B5C3] dark:bg-[#24212c] dark:text-[#F7B5C3] dark:ring-[#322d3d]">
          {logs.length} report{logs.length === 1 ? '' : 's'}
        </span>
      </div>

      {logs.length === 0 ? (
        <div className="px-6 py-12 text-center">
          <FileSpreadsheet className="mx-auto h-8 w-8 text-[#8B1E3F] dark:text-[#F7B5C3]" />
          <h4 className="mt-3 text-sm font-bold text-[#221016] dark:text-[#f5f3f7]">
            No CSV exports yet
          </h4>
          <p className="mt-1 text-xs text-[#6E4E58] dark:text-[#c4bed0]">
            Build your first lead campaign report and download it in RFC-compliant CSV format.
          </p>
          <button
            type="button"
            onClick={onOpenBuilder}
            className="mt-4 inline-flex h-9 items-center gap-1.5 rounded-xl bg-gradient-to-b from-[#AD2B52] to-[#731633] px-4 text-xs font-semibold text-white shadow-sm transition hover:brightness-110"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Create Your First Export</span>
          </button>
        </div>
      ) : (
        <div className="table-wrapper">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-[#F0D5DC] bg-[#F7ECEF] text-[10px] font-bold uppercase tracking-wider text-[#5D3F4B] dark:border-[#322d3d] dark:bg-[#24212c] dark:text-[#c4bed0]">
                <th className="px-5 py-3">Report Name</th>
                <th className="px-4 py-3">Category / Filter</th>
                <th className="px-4 py-3">Mode</th>
                <th className="px-4 py-3">Rows</th>
                <th className="px-4 py-3">Date &amp; Time</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F0D5DC]/70 text-xs dark:divide-[#322d3d]/80">
              {logs.map((log) => (
                <tr
                  key={log.id}
                  className="transition-colors hover:bg-[#FDF2F4]/60 dark:hover:bg-[#24212c]/70"
                >
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#FDF2F4] text-[#8B1E3F] dark:bg-[#24212c] dark:text-[#F7B5C3]">
                        <FileSpreadsheet className="h-4 w-4" />
                      </div>
                      <span className="max-w-[230px] truncate font-semibold text-[#221016] dark:text-[#f5f3f7]">
                        {log.filename}
                      </span>
                    </div>
                  </td>

                  <td className="px-4 py-3 text-[#5D3F4B] dark:text-[#c4bed0]">
                    {log.scope || 'All Leads'}
                  </td>

                  <td className="whitespace-nowrap px-4 py-3">
                    <span className="inline-flex rounded-full border border-[#E5C8D3] bg-[#FBF4F6] px-2.5 py-0.5 text-[11px] font-semibold text-[#5D3F4B] dark:border-[#322d3d] dark:bg-[#24212c] dark:text-[#c4bed0]">
                      {log.mode || defaultModeLabel}
                    </span>
                  </td>

                  <td className="whitespace-nowrap px-4 py-3">
                    <span className="inline-flex rounded-full bg-[#FCE7EC] px-2.5 py-0.5 text-[11px] font-bold tabular-nums text-[#8B1E3F] dark:bg-[#3A1422] dark:text-[#F7B5C3]">
                      {log.rowCount} lead{log.rowCount === 1 ? '' : 's'}
                    </span>
                  </td>

                  <td className="whitespace-nowrap px-4 py-3 tabular-nums text-[#6E4E58] dark:text-[#c4bed0]">
                    {log.exportedAt}
                  </td>

                  <td className="whitespace-nowrap px-5 py-3 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => onRedownload(log)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-[#F0D5DC] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#8B1E3F] transition hover:border-[#F7B5C3] hover:bg-[#FDF2F4] dark:border-[#322d3d] dark:bg-[#24212c] dark:text-[#F7B5C3] dark:hover:border-[#F7B5C3]/50"
                      >
                        <Download className="h-3.5 w-3.5" />
                        <span>Re-download CSV</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteLog(log.id)}
                        aria-label={`Remove export log ${log.filename}`}
                        className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-transparent text-[#6E4E58] transition hover:border-[#F0D5DC] hover:bg-[#FDF2F4] hover:text-[#8B1E3F] dark:text-[#c4bed0] dark:hover:border-[#322d3d] dark:hover:bg-[#24212c]"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </motion.section>
  );
}
