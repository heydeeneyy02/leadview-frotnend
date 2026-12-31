import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Flame, MapPin } from 'lucide-react';

function getIntensityClasses(ratio) {
  if (ratio >= 0.75) {
    return 'border-[#9E2049]/45 bg-[#F4D5DF] text-[#390D1C] dark:border-[#F7B5C3]/40 dark:bg-[#4A1728] dark:text-[#f5f3f7]';
  }
  if (ratio >= 0.45) {
    return 'border-[#E9B9C9] bg-[#F9E7ED] text-[#390D1C] dark:border-[#6E263D] dark:bg-[#35121E] dark:text-[#f5f3f7]';
  }
  return 'border-[#E5C8D3] bg-[#FBF4F6] text-[#221016] dark:border-[#322d3d] dark:bg-[#141318]/80 dark:text-[#f5f3f7]';
}

export default function AreaHeatmapCard({ leads = [], isAgencySeoMode = false }) {
  const navigate = useNavigate();

  const areas = useMemo(() => {
    const map = new Map();
    leads.forEach((lead) => {
      const areaName = (lead.area || '').trim();
      if (!areaName) return;

      const entry = map.get(areaName) || {
        area: areaName,
        city: lead.city,
        total: 0,
        hotMatch: 0,
      };
      entry.total += 1;
      const scoreVal = lead.displayScore ?? lead.score;
      const matchesModeWebsite = isAgencySeoMode ? Boolean(lead.website) : !lead.website;
      if (matchesModeWebsite && scoreVal >= 85) {
        entry.hotMatch += 1;
      }
      map.set(areaName, entry);
    });

    const list = Array.from(map.values())
      .sort((a, b) => b.hotMatch - a.hotMatch || b.total - a.total)
      .slice(0, 8);

    const maxDensity = Math.max(1, ...list.map((i) => i.hotMatch || i.total));
    return list.map((item) => ({
      ...item,
      ratio: (item.hotMatch || item.total * 0.5) / maxDensity,
    }));
  }, [leads, isAgencySeoMode]);

  return (
    <motion.section
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.42, delay: 0.34 }}
      aria-label="Area Hotspot Grid"
      className="rounded-2xl border border-[#E5C8D3] bg-white p-5 shadow-[0_1px_2px_rgba(57,13,28,0.05),0_8px_24px_rgba(57,13,28,0.05)] dark:border-[#322d3d] dark:bg-[#1c1a22] dark:shadow-[0_4px_24px_rgba(0,0,0,0.35)]"
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-base font-bold text-[#221016] dark:text-[#f5f3f7]">
            Area Hotspot Grid
          </h3>
          <p className="text-xs text-[#5D3F4B] dark:text-[#c4bed0]">
            {isAgencySeoMode
              ? 'Top neighborhoods ranked by Has-Website HOT lead density - click an area to filter'
              : 'Top neighborhoods ranked by No-Website HOT lead density - click an area to filter'}
          </p>
        </div>
      </div>

      {areas.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[#E5C8D3] py-8 text-center text-xs text-[#5D3F4B] dark:border-[#322d3d] dark:text-[#c4bed0]">
          No area data available for the current filters.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {areas.map((item) => (
            <button
              key={`${item.area}-${item.city}`}
              type="button"
              onClick={() => navigate(`/leads?area=${encodeURIComponent(item.area)}`)}
              className={`flex items-center justify-between gap-3 rounded-xl border p-3.5 text-left transition-all duration-150 hover:-translate-y-0.5 hover:shadow-sm ${getIntensityClasses(item.ratio)}`}
            >
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 truncate text-xs font-bold">
                  <MapPin className="h-3.5 w-3.5 shrink-0 text-[#8B1E3F] dark:text-[#F7B5C3]" />
                  <span className="truncate">{item.area}</span>
                </div>
                <div className="mt-0.5 text-[11px] opacity-75">
                  {item.city} • {item.total} leads
                </div>
              </div>

              <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-white/90 px-2 py-0.5 text-[10px] font-extrabold tabular-nums text-[#8B1E3F] ring-1 ring-[#E9B9C9] dark:bg-[#1c1a22] dark:text-[#F7B5C3] dark:ring-[#4A1C2D]">
                <Flame className="h-2.5 w-2.5 fill-current" />
                {item.hotMatch}
              </span>
            </button>
          ))}
        </div>
      )}
    </motion.section>
  );
}
