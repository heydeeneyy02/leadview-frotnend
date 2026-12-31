import { Link } from 'react-router-dom';
import { Clock } from 'lucide-react';
import { useLeads } from '../../context/LeadContext';
import { getCategoryIcon } from '../../utils/categoryIcons';

export default function SearchHistoryPanel() {
  const { history, activeHistoryId, applyHistoryItem } = useLeads();

  return (
    <aside
      aria-label="Search History"
      className="rounded-2xl border border-[#E5C8D3] bg-white p-3.5 shadow-[0_1px_2px_rgba(57,13,28,0.05),0_8px_24px_rgba(57,13,28,0.05)] transition-colors dark:border-[#322d3d] dark:bg-[#1c1a22] dark:shadow-[0_4px_24px_rgba(0,0,0,0.35)]"
    >
      <div className="mb-3 flex items-center justify-between px-0.5">
        <h2 className="text-sm font-bold text-[#221016] dark:text-[#f5f3f7]">
          Search History
        </h2>
        <Link
          to="/history"
          className="text-xs font-semibold text-[#8B1E3F] transition hover:text-[#6E1631] hover:underline dark:text-[#F7B5C3] dark:hover:text-white"
        >
          View All
        </Link>
      </div>

      <div className="space-y-2">
        {history.slice(0, 6).map((item) => {
          const Icon = getCategoryIcon(item.businessType);
          const isActive = activeHistoryId === item.id;
          const matchRatio = item.total > 0 ? Math.round((item.matched / item.total) * 100) : 0;

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => applyHistoryItem(item)}
              className={[
                'w-full rounded-xl border p-2.5 text-left transition-all',
                isActive
                  ? 'border-[#F7B5C3] border-l-[3px] border-l-[#8B1E3F] bg-[#FDF2F4] dark:border-[#6E263D] dark:border-l-[#F7B5C3] dark:bg-[#24212c]'
                  : 'border-[#F0D5DC]/80 bg-white hover:border-[#F7B5C3] hover:bg-[#FBF4F6] dark:border-[#322d3d] dark:bg-[#141318]/60 dark:hover:border-[#6E263D] dark:hover:bg-[#24212c]/70',
              ].join(' ')}
            >
              <div className="flex items-start gap-2">
                <div
                  className={[
                    'flex h-7 w-7 shrink-0 items-center justify-center rounded-lg',
                    isActive
                      ? 'bg-[#8B1E3F] text-[#F7B5C3] dark:bg-[#A8284F] dark:text-white'
                      : 'bg-[#FDF2F4] text-[#8B1E3F] dark:bg-[#24212c] dark:text-[#F7B5C3]',
                  ].join(' ')}
                >
                  <Icon className="h-3.5 w-3.5" />
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-1.5">
                    <span className="truncate text-xs font-bold text-[#221016] dark:text-[#f5f3f7]">
                      {item.businessType === 'All' ? 'All Categories' : item.businessType}
                    </span>
                    <span className="shrink-0 rounded-full bg-white px-1.5 py-0.5 text-[10px] font-bold tabular-nums text-[#8B1E3F] ring-1 ring-[#F0D5DC] dark:bg-[#1c1a22] dark:text-[#F7B5C3] dark:ring-[#322d3d]">
                      {item.matched}/{item.total}
                    </span>
                  </div>

                  <p className="mt-0.5 truncate text-[11px] font-medium text-[#6E4E58] dark:text-[#c4bed0]">
                    {item.cities.length > 0 ? item.cities.join(', ') : 'All Cities'}
                  </p>

                  {/* Mini progress indicator */}
                  <div className="mt-1.5 h-1 w-full overflow-hidden rounded-full bg-[#F0D5DC]/70 dark:bg-[#322d3d]">
                    <div
                      className="h-full rounded-full bg-[#8B1E3F]/80 dark:bg-[#F7B5C3]"
                      style={{ width: `${Math.max(8, matchRatio)}%` }}
                    />
                  </div>

                  <div className="mt-1.5 flex items-center gap-1 text-[10px] font-medium text-[#6E4E58]/75 dark:text-[#c4bed0]/80">
                    <Clock className="h-2.5 w-2.5" />
                    <span>{item.timestamp}</span>
                  </div>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </aside>
  );
}
