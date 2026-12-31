import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { Calendar, MapPin, Plus, Radio, RotateCcw, SlidersHorizontal } from 'lucide-react';
import { useLeads } from '../context/LeadContext';
import { calculateLeadScore, SCORING_MODES } from '../utils/scoring';
import { getRecentGroups } from '../utils/recencyGroups';
import CustomSelect from '../components/common/CustomSelect';
import DashboardKpiGrid from '../components/dashboard/DashboardKpiGrid';
import OpportunityMatrixChart from '../components/dashboard/OpportunityMatrixChart';
import CategoryBreakdownChart from '../components/dashboard/CategoryBreakdownChart';
import EmailFunnelCard from '../components/dashboard/EmailFunnelCard';
import OutreachGoalCard from '../components/dashboard/OutreachGoalCard';
import ReadyToCallQueue from '../components/dashboard/ReadyToCallQueue';
import AreaHeatmapCard from '../components/dashboard/AreaHeatmapCard';
import LeadDetailDrawer from '../components/dashboard/LeadDetailDrawer';

const MODE_OPTIONS = [
  { id: 'all', label: 'All Modes' },
  { id: SCORING_MODES.WEB_DESIGNER, label: 'Web Designer' },
  { id: SCORING_MODES.AGENCY_SEO, label: 'Agency by SEO' },
];

const TIMEFRAME_OPTIONS = [
  { id: 'all', label: 'All Time' },
  { id: '7d', label: 'Last 7 Days' },
  { id: 'today', label: 'Today' },
];

function isWithinTimeframe(isoDate, timeframe) {
  if (timeframe === 'all' || !isoDate) return true;
  const created = new Date(isoDate);
  if (Number.isNaN(created.getTime())) return true;

  const now = new Date();
  if (timeframe === 'today') {
    return (
      created.getFullYear() === now.getFullYear() &&
      created.getMonth() === now.getMonth() &&
      created.getDate() === now.getDate()
    );
  }
  if (timeframe === '7d') {
    const sevenDaysAgo = now.getTime() - 7 * 24 * 60 * 60 * 1000;
    return created.getTime() >= sevenDaysAgo;
  }
  return true;
}

export default function DashboardPage() {
  const { leads, scoringMode, isLoading } = useLeads();
  const navigate = useNavigate();

  const [modeFilter, setModeFilter] = useState('all');
  const [cityFilter, setCityFilter] = useState('all');
  const [timeframe, setTimeframe] = useState('all');
  const [selectedLead, setSelectedLead] = useState(null);

  // Dynamic city list built from saved leads, newest activity first
  const cityOptions = useMemo(() => {
    const recentCities = getRecentGroups(leads, 'city', 7).sorted.map((g) => g.name);

    return [
      { value: 'all', label: 'All Cities', icon: MapPin },
      ...recentCities.map((city) => ({ value: city, label: city, icon: MapPin })),
    ];
  }, [leads]);

  // Live cross-filtered & dynamically scored leads (does not mutate Settings)
  const filteredLeads = useMemo(() => {
    const activeDisplayMode = modeFilter === 'all' ? scoringMode : modeFilter;

    return leads
      .filter((lead) => {
        if (cityFilter !== 'all' && lead.city !== cityFilter) return false;
        if (!isWithinTimeframe(lead.createdAt, timeframe)) return false;
        return true;
      })
      .map((lead) => ({
        ...lead,
        displayScore:
          modeFilter === 'all'
            ? lead.score
            : calculateLeadScore(lead, activeDisplayMode),
      }));
  }, [leads, scoringMode, modeFilter, cityFilter, timeframe]);

  const isAgencySeoMode =
    modeFilter === SCORING_MODES.AGENCY_SEO ||
    (modeFilter === 'all' && scoringMode === SCORING_MODES.AGENCY_SEO);

  const metrics = useMemo(() => {
    const totalLeads = filteredLeads.length;
    const hotLeads = filteredLeads.filter((l) => l.displayScore >= 85).length;
    const noWebsiteLeads = filteredLeads.filter((l) => !l.website).length;
    const hasWebsiteLeads = filteredLeads.filter((l) => Boolean(l.website)).length;
    const emailsFound = filteredLeads.filter((l) => Boolean(l.email)).length;
    const emailRate = totalLeads > 0 ? Math.round((emailsFound / totalLeads) * 100) : 0;

    return {
      totalLeads,
      hotLeads,
      noWebsiteLeads,
      hasWebsiteLeads,
      emailsFound,
      emailRate,
    };
  }, [filteredLeads]);

  return (
    <MotionConfig reducedMotion="user">
      <div className="w-full max-w-full min-w-0 space-y-5">
        {/* Command Center Header Row */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-xl font-extrabold tracking-tight text-[#221016] dark:text-[#f5f3f7]">
              Dashboard
            </h2>
            <p className="mt-0.5 text-xs text-[#5D3F4B] dark:text-[#c4bed0]">
              Real-time lead intelligence &amp; outreach overview
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Live Scraper Status Pill */}
            <span className="inline-flex items-center gap-2 rounded-full border border-[#10B981]/30 bg-[#ECFDF5] px-3 py-1.5 text-xs font-semibold text-[#047857] dark:border-[#10B981]/30 dark:bg-[#0E261E] dark:text-[#34D399]">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#10B981] opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-[#10B981]" />
              </span>
              <Radio className="h-3.5 w-3.5" />
              <span>Scraper Ready</span>
            </span>

            {/* Primary + New Search CTA */}
            <button
              type="button"
              onClick={() => navigate('/search')}
              className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-gradient-to-b from-[#AD2B52] to-[#731633] px-4 text-xs font-semibold tracking-[0.01em] text-white shadow-[0_6px_16px_-4px_rgba(139,30,63,0.42),inset_0_1px_0_rgba(255,255,255,0.22)] transition-all duration-150 hover:-translate-y-[1px] hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8B1E3F]/40 active:translate-y-0"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>New Search</span>
            </button>
          </div>
        </div>

        {/* Global Interactive Filter Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E5C8D3] bg-white px-4 py-3 shadow-[0_1px_2px_rgba(57,13,28,0.04),0_6px_20px_rgba(57,13,28,0.04)] dark:border-[#322d3d] dark:bg-[#1c1a22] dark:shadow-[0_4px_24px_rgba(0,0,0,0.35)]">
          {/* Mode Switcher Pills */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-[#5D3F4B] dark:text-[#c4bed0]">
              <SlidersHorizontal className="h-3 w-3 text-[#9E2049] dark:text-[#F7B5C3]" />
              Mode:
            </span>
            <div className="inline-flex rounded-xl border border-[#E5C8D3] bg-[#FBF4F6] p-1 dark:border-[#322d3d] dark:bg-[#141318]">
              {MODE_OPTIONS.map((opt) => {
                const active = modeFilter === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setModeFilter(opt.id)}
                    className={[
                      'rounded-lg px-3 py-1 text-xs font-semibold transition-all',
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

          {/* Right Controls: City Filter + Timeframe Toggle */}
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="w-44">
              <CustomSelect
                ariaLabel="Filter dashboard by city"
                value={cityFilter}
                onChange={setCityFilter}
                options={cityOptions}
              />
            </div>

            <div className="inline-flex items-center rounded-xl border border-[#E5C8D3] bg-[#FBF4F6] p-1 dark:border-[#322d3d] dark:bg-[#141318]">
              <Calendar className="ml-2 mr-1.5 h-3.5 w-3.5 text-[#5D3F4B] dark:text-[#c4bed0]" />
              {TIMEFRAME_OPTIONS.map((tf) => {
                const active = timeframe === tf.id;
                return (
                  <button
                    key={tf.id}
                    type="button"
                    onClick={() => setTimeframe(tf.id)}
                    className={[
                      'rounded-lg px-2.5 py-1 text-xs font-semibold transition-all',
                      active
                        ? 'bg-white text-[#8B1E3F] shadow-xs ring-1 ring-[#E5C8D3] dark:bg-[#24212c] dark:text-[#F7B5C3] dark:ring-[#322d3d]'
                        : 'text-[#5D3F4B] hover:text-[#221016] dark:text-[#c4bed0] dark:hover:text-[#f5f3f7]',
                    ].join(' ')}
                  >
                    {tf.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Animated KPI Cards Grid */}
        <DashboardKpiGrid
          metrics={metrics}
          isLoading={isLoading}
          isAgencySeoMode={isAgencySeoMode}
        />

        {!isLoading && filteredLeads.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#E5C8D3] bg-white px-6 py-14 text-center shadow-[0_1px_2px_rgba(57,13,28,0.04)] dark:border-[#322d3d] dark:bg-[#1c1a22]">
            <p className="text-sm font-bold text-[#221016] dark:text-[#f5f3f7]">
              No matching leads
            </p>
            <p className="mt-1 text-xs text-[#5D3F4B] dark:text-[#c4bed0]">
              No leads match your current Mode, City, or Timeframe filter.
            </p>
            <button
              type="button"
              onClick={() => {
                setModeFilter('all');
                setCityFilter('all');
                setTimeframe('all');
              }}
              className="mt-4 inline-flex h-9 items-center gap-1.5 rounded-xl bg-[#8B1E3F] px-4 text-xs font-semibold text-white transition hover:bg-[#6E1631]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset Filters</span>
            </button>
          </div>
        ) : (
          <>
            {/* Row 2: Opportunity Matrix (7 cols) + Category/City Breakdown (5 cols) */}
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <OpportunityMatrixChart leads={filteredLeads} onSelectLead={setSelectedLead} />
              </div>
              <div className="lg:col-span-5">
                <CategoryBreakdownChart leads={filteredLeads} />
              </div>
            </div>

            {/* Row 3: Email Discovery & Outreach Funnel */}
            <EmailFunnelCard leads={filteredLeads} />

            {/* Row 4: Outreach Goal Ring (4 cols) + Ready to Call Queue (8 cols) */}
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
              <div className="lg:col-span-4">
                <OutreachGoalCard leads={filteredLeads} />
              </div>
              <div className="lg:col-span-8">
                <ReadyToCallQueue leads={filteredLeads} onSelectLead={setSelectedLead} />
              </div>
            </div>

            {/* Row 5: Area Hotspot Grid */}
            <AreaHeatmapCard leads={filteredLeads} isAgencySeoMode={isAgencySeoMode} />
          </>
        )}
      </div>

      <LeadDetailDrawer
        lead={selectedLead}
        onClose={() => setSelectedLead(null)}
      />
    </MotionConfig>
  );
}
