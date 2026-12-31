import { useState } from 'react';
import { motion } from 'framer-motion';
import { Database, RotateCcw, Trash2 } from 'lucide-react';

export default function WorkspaceDataCard({
  onClearSearchHistory,
  onClearExportHistory,
  onResetPreferences,
}) {
  const [confirmAction, setConfirmAction] = useState(null);

  const actions = [
    {
      id: 'history',
      title: 'Clear Search History Logs',
      desc: 'Hide all past scan logs from your Search History timeline.',
      buttonLabel: 'Clear History',
      danger: true,
      onConfirm: () => {
        onClearSearchHistory();
        setConfirmAction(null);
      },
    },
    {
      id: 'exports',
      title: 'Clear CSV Export History',
      desc: 'Remove local & session CSV report logs from Export History.',
      buttonLabel: 'Clear Exports',
      danger: true,
      onConfirm: () => {
        onClearExportHistory();
        setConfirmAction(null);
      },
    },
    {
      id: 'reset',
      title: 'Reset UI Preferences',
      desc: 'Restore default daily goal (15), page size (50), and scoring mode.',
      buttonLabel: 'Reset Defaults',
      danger: false,
      onConfirm: () => {
        onResetPreferences();
        setConfirmAction(null);
      },
    },
  ];

  return (
    <motion.section
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: 0.14, ease: [0.16, 1, 0.3, 1] }}
      className="rounded-2xl border border-[#F0D5DC]/80 bg-white p-5 shadow-[0_1px_2px_rgba(46,11,22,0.04),0_6px_20px_rgba(46,11,22,0.04)] dark:border-[#322d3d] dark:bg-[#1c1a22] dark:shadow-[0_4px_24px_rgba(0,0,0,0.35)] lg:col-span-5"
    >
      <div className="flex items-center gap-2">
        <Database className="h-4 w-4 text-[#8B1E3F] dark:text-[#F7B5C3]" />
        <h2 className="text-base font-bold text-[#221016] dark:text-[#f5f3f7]">
          Data &amp; Cache Controls
        </h2>
      </div>
      <p className="mt-0.5 text-xs text-[#6E4E58] dark:text-[#c4bed0]">
        Manage local logs and workspace preferences safely without deleting saved CRM leads.
      </p>

      <div className="mt-4 space-y-3">
        {actions.map((item) => {
          const isConfirming = confirmAction === item.id;
          return (
            <div
              key={item.id}
              className="flex flex-col justify-between gap-3 rounded-xl border border-[#F0D5DC] bg-[#FBF4F6] p-3.5 dark:border-[#322d3d] dark:bg-[#141318]/70 sm:flex-row sm:items-center"
            >
              <div className="min-w-0">
                <div className="text-xs font-bold text-[#221016] dark:text-[#f5f3f7]">
                  {item.title}
                </div>
                <div className="mt-0.5 text-[11px] text-[#6E4E58] dark:text-[#c4bed0]">
                  {item.desc}
                </div>
              </div>

              {isConfirming ? (
                <div className="flex shrink-0 items-center gap-1.5">
                  <button
                    type="button"
                    onClick={item.onConfirm}
                    className={[
                      'h-8 rounded-lg px-2.5 text-[11px] font-semibold text-white transition',
                      item.danger
                        ? 'bg-[#DC2626] hover:bg-[#B91C1C]'
                        : 'bg-[#8B1E3F] hover:bg-[#6E1631]',
                    ].join(' ')}
                  >
                    Confirm
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmAction(null)}
                    className="h-8 rounded-lg border border-[#DFBCC8] bg-white px-2.5 text-[11px] font-semibold text-[#5D3F4B] dark:border-[#322d3d] dark:bg-[#24212c] dark:text-[#c4bed0]"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmAction(item.id)}
                  className={[
                    'inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg border px-3 text-[11px] font-semibold transition',
                    item.danger
                      ? 'border-[#F0D5DC] bg-white text-[#DC2626] hover:border-[#DC2626]/40 hover:bg-[#FEF2F2] dark:border-[#322d3d] dark:bg-[#24212c] dark:text-[#FCA5A5]'
                      : 'border-[#F0D5DC] bg-white text-[#8B1E3F] hover:border-[#8B1E3F] hover:bg-[#FDF2F4] dark:border-[#322d3d] dark:bg-[#24212c] dark:text-[#F7B5C3]',
                  ].join(' ')}
                >
                  {item.danger ? (
                    <Trash2 className="h-3 w-3" />
                  ) : (
                    <RotateCcw className="h-3 w-3" />
                  )}
                  <span>{item.buttonLabel}</span>
                </button>
              )}
            </div>
          );
        })}
      </div>
    </motion.section>
  );
}
