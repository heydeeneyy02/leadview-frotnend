import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useTheme } from '../../context/ThemeContext';
import { getRecentGroups } from '../../utils/recencyGroups';

function BreakdownTooltip({ active, payload }) {
  if (!active || !payload || payload.length === 0) return null;
  const item = payload[0]?.payload;
  if (!item) return null;

  return (
    <div className="rounded-xl border border-[#E5C8D3] bg-white/95 px-3 py-2 text-xs shadow-[0_10px_24px_rgba(57,13,28,0.14)] backdrop-blur-md dark:border-[#322d3d] dark:bg-[#1c1a22]/95">
      <div className="font-bold text-[#221016] dark:text-[#f5f3f7]">{item.name}</div>
      <div className="mt-0.5 tabular-nums text-[#8B1D3B] dark:text-[#F7B5C3]">
        <strong>{item.count}</strong> leads • Click to view
      </div>
    </div>
  );
}

export default function CategoryBreakdownChart({ leads = [] }) {
  const [groupBy, setGroupBy] = useState('category');
  const navigate = useNavigate();
  const { isDark } = useTheme();
  const axisStroke = isDark ? 'rgba(255, 255, 255, 0.12)' : '#E5C8D3';
  const tickColor = isDark ? '#c4bed0' : '#6E4E58';

  const chartData = useMemo(() => {
    return getRecentGroups(leads, groupBy, 7).visible;
  }, [leads, groupBy]);

  const handleBarClick = (entry) => {
    const name = entry?.name || entry?.payload?.name;
    if (!name) return;
    const param = groupBy === 'category' ? 'category' : 'city';
    navigate(`/leads?${param}=${encodeURIComponent(name)}`);
  };

  return (
    <motion.section
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.42, delay: 0.18 }}
      aria-label="Category and City Breakdown"
      className="flex h-full flex-col rounded-2xl border border-[#E5C8D3] bg-white p-5 shadow-[0_1px_2px_rgba(57,13,28,0.05),0_8px_24px_rgba(57,13,28,0.05)] dark:border-[#322d3d] dark:bg-[#1c1a22] dark:shadow-[0_4px_24px_rgba(0,0,0,0.35)]"
    >
      <div className="mb-4 flex flex-wrap items-start justify-between gap-2">
        <div>
          <h3 className="text-base font-bold text-[#221016] dark:text-[#f5f3f7]">
            Lead Breakdown
          </h3>
          <p className="text-xs text-[#5D3F4B] dark:text-[#c4bed0]">
            Showing 7 most recent • Click a bar to filter leads
          </p>
        </div>

        <div className="inline-flex rounded-xl border border-[#E5C8D3] bg-[#FBF4F6] p-0.5 dark:border-[#322d3d] dark:bg-[#141318]">
          {[
            { id: 'category', label: 'By Category' },
            { id: 'city', label: 'By City' },
          ].map((opt) => {
            const active = groupBy === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => setGroupBy(opt.id)}
                className={[
                  'rounded-lg px-2.5 py-1 text-[11px] font-semibold transition-all',
                  active
                    ? 'bg-gradient-to-r from-[#AD2B52] to-[#731633] text-white shadow-xs'
                    : 'text-[#5D3F4B] hover:text-[#221016] dark:text-[#c4bed0] dark:hover:text-[#f5f3f7]',
                ].join(' ')}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      {chartData.length === 0 ? (
        <div className="flex h-[290px] items-center justify-center rounded-xl border border-dashed border-[#E5C8D3] text-xs text-[#5D3F4B] dark:border-[#322d3d] dark:text-[#c4bed0]">
          No data available for breakdown.
        </div>
      ) : (
        <div className="h-[290px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={chartData}
              layout="vertical"
              margin={{ top: 4, right: 16, bottom: 4, left: 4 }}
            >
              <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke={axisStroke} strokeOpacity={isDark ? 0.8 : 0.4} />
              <XAxis
                type="number"
                allowDecimals={false}
                tick={{ fontSize: 11, fill: tickColor }}
                axisLine={{ stroke: axisStroke }}
                tickLine={false}
              />
              <YAxis
                type="category"
                dataKey="name"
                width={96}
                tick={{ fontSize: 11, fill: tickColor, fontWeight: 600 }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip cursor={{ fill: isDark ? 'rgba(224, 90, 125, 0.1)' : 'rgba(139, 29, 59, 0.06)' }} content={<BreakdownTooltip />} />
              <Bar
                dataKey="count"
                fill={isDark ? '#e05a7d' : '#8B1D3B'}
                radius={[0, 8, 8, 0]}
                barSize={20}
                isAnimationActive={true}
                animationDuration={550}
                className="cursor-pointer"
                onClick={handleBarClick}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </motion.section>
  );
}
