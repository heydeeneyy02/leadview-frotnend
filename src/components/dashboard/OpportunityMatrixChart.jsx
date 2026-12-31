import { useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  CartesianGrid,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Globe, GlobeLock, Star } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';

function MatrixTooltip({ active, payload }) {
  if (!active || !payload || payload.length === 0) return null;
  const item = payload[0]?.payload;
  if (!item) return null;

  return (
    <div className="min-w-[210px] rounded-xl border border-[#E5C8D3] bg-white/95 p-3 text-xs shadow-[0_12px_32px_rgba(57,13,28,0.16)] backdrop-blur-md dark:border-[#322d3d] dark:bg-[#1c1a22]/95 dark:shadow-[0_12px_32px_rgba(0,0,0,0.55)]">
      <div className="flex items-start justify-between gap-2">
        <div className="font-bold text-[#221016] dark:text-[#f5f3f7]">{item.company}</div>
        <span className="shrink-0 rounded-full bg-[#8B1D3B] px-2 py-0.5 text-[10px] font-bold tabular-nums text-white">
          {item.displayScore}
        </span>
      </div>
      <div className="mt-0.5 text-[11px] text-[#5D3F4B] dark:text-[#c4bed0]">
        {item.area ? `${item.area}, ` : ''}
        {item.city}
      </div>

      <div className="mt-2.5 flex items-center justify-between gap-3 border-t border-[#E5C8D3]/70 pt-2 dark:border-[#322d3d]">
        <span className="inline-flex items-center gap-1 font-semibold tabular-nums text-[#221016] dark:text-[#f5f3f7]">
          <Star className="h-3 w-3 fill-[#C89B6D] text-[#C89B6D]" />
          {Number(item.rating).toFixed(1)} ({item.reviews})
        </span>
        {item.website ? (
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#0f766e] dark:text-[#5eead4]">
            <Globe className="h-3 w-3" />
            Has Website
          </span>
        ) : (
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#be123c] dark:text-[#F7B5C3]">
            <GlobeLock className="h-3 w-3" />
            No Website
          </span>
        )}
      </div>
      <div className="mt-1.5 text-[10px] font-medium text-[#5D3F4B]/80 dark:text-[#c4bed0]/80">
        Click dot to inspect lead details
      </div>
    </div>
  );
}

export default function OpportunityMatrixChart({ leads = [], onSelectLead }) {
  const { isDark } = useTheme();
  const axisStroke = isDark ? 'rgba(255, 255, 255, 0.12)' : '#E5C8D3';
  const tickColor = isDark ? '#948ca3' : '#6E4E58';
  const { noWebsiteData, hasWebsiteData, yDomain } = useMemo(() => {
    const noWeb = [];
    const hasWeb = [];
    let minRating = 3.5;

    leads.forEach((lead) => {
      const r = Number(lead.rating) || 0;
      if (r > 0 && r < minRating) minRating = Math.max(1.0, Math.floor(r * 2) / 2);
      if (lead.website) {
        hasWeb.push(lead);
      } else {
        noWeb.push(lead);
      }
    });

    return {
      noWebsiteData: noWeb,
      hasWebsiteData: hasWeb,
      yDomain: [minRating, 5.0],
    };
  }, [leads]);

  return (
    <motion.section
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.42, delay: 0.12 }}
      aria-label="Opportunity Matrix"
      className="flex h-full flex-col rounded-2xl border border-[#E5C8D3] bg-white p-5 shadow-[0_1px_2px_rgba(57,13,28,0.05),0_8px_24px_rgba(57,13,28,0.05)] dark:border-[#322d3d] dark:bg-[#1c1a22] dark:shadow-[0_4px_24px_rgba(0,0,0,0.35)]"
    >
      <div className="mb-4 flex flex-wrap items-start justify-between gap-2">
        <div>
          <h3 className="text-base font-bold text-[#221016] dark:text-[#f5f3f7]">
            Opportunity Matrix
          </h3>
          <p className="text-xs text-[#5D3F4B] dark:text-[#c4bed0]">
            Rating vs. review volume - click any dot to open lead details
          </p>
        </div>

        <div className="flex items-center gap-3 text-[11px] font-semibold">
          <span className="inline-flex items-center gap-1.5 text-[#be123c] dark:text-[#F7B5C3]">
            <span className="h-2.5 w-2.5 rounded-full bg-[#be123c]" />
            No Website ({noWebsiteData.length})
          </span>
          <span className="inline-flex items-center gap-1.5 text-[#0f766e] dark:text-[#5eead4]">
            <span className="h-2.5 w-2.5 rounded-full bg-[#0f766e]" />
            Has Website ({hasWebsiteData.length})
          </span>
        </div>
      </div>

      {leads.length === 0 ? (
        <div className="flex h-[290px] items-center justify-center rounded-xl border border-dashed border-[#E5C8D3] text-xs text-[#5D3F4B] dark:border-[#322d3d] dark:text-[#c4bed0]">
          No leads match the current global filters.
        </div>
      ) : (
        <div className="h-[290px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <ScatterChart margin={{ top: 10, right: 14, bottom: 8, left: -12 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={axisStroke} strokeOpacity={isDark ? 0.8 : 0.45} />
              <XAxis
                type="number"
                dataKey="reviews"
                name="Reviews"
                tick={{ fontSize: 11, fill: tickColor }}
                axisLine={{ stroke: axisStroke }}
                tickLine={false}
              />
              <YAxis
                type="number"
                dataKey="rating"
                name="Rating"
                domain={yDomain}
                tick={{ fontSize: 11, fill: tickColor }}
                axisLine={{ stroke: axisStroke }}
                tickLine={false}
              />
              <Tooltip
                cursor={{ strokeDasharray: '3 3', stroke: isDark ? '#e05a7d' : '#8B1D3B' }}
                content={<MatrixTooltip />}
              />
              <Scatter
                name="No Website"
                data={noWebsiteData}
                fill={isDark ? '#e05a7d' : '#be123c'}
                fillOpacity={0.85}
                isAnimationActive={true}
                animationDuration={550}
                className="cursor-pointer"
                onClick={(point) => {
                  const lead = point?.payload || point;
                  if (lead?.id) onSelectLead?.(lead);
                }}
              />
              <Scatter
                name="Has Website"
                data={hasWebsiteData}
                fill="#0f766e"
                fillOpacity={0.82}
                isAnimationActive={true}
                animationDuration={550}
                className="cursor-pointer"
                onClick={(point) => {
                  const lead = point?.payload || point;
                  if (lead?.id) onSelectLead?.(lead);
                }}
              />
            </ScatterChart>
          </ResponsiveContainer>
        </div>
      )}
    </motion.section>
  );
}
