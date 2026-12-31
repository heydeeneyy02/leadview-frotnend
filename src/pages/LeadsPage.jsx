import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Flame, Globe, Palette } from 'lucide-react';
import { useLeads } from '../context/LeadContext';
import { SCORING_MODES } from '../utils/scoring';
import { getRecentGroups } from '../utils/recencyGroups';
import LeadsTable from '../components/dashboard/LeadsTable';
import LeadDetailDrawer from '../components/dashboard/LeadDetailDrawer';
import LeadsWorkspaceFilters from '../components/leads/LeadsWorkspaceFilters';

const STATUS_TABS = ['All', 'New Lead', 'Contacted', 'Follow Up'];

export default function LeadsPage() {
  const { leads, scoringMode, emailFilter, tableSearchQuery, setTableSearchQuery } = useLeads();
  const [searchParams, setSearchParams] = useSearchParams();
  const [statusFilter, setStatusFilter] = useState('All');
  const [selectedLead, setSelectedLead] = useState(null);

  const scoreFilter = searchParams.get('filter');
  const websiteParam = searchParams.get('website');
  const categoryParam = searchParams.get('category');
  const cityParam = searchParams.get('city');
  const areaParam = searchParams.get('area');
  const statusParam = searchParams.get('status');
  const hasEmailParam = searchParams.get('hasEmail');
  const qParam = searchParams.get('q') || '';
  const leadIdParam = searchParams.get('leadId');

  const activeStatus = statusParam || statusFilter;
  const selectedCategory = categoryParam || 'All';
  const selectedCity = cityParam || 'All';

  const hasAnyFilter = Boolean(
    scoreFilter ||
      websiteParam ||
      categoryParam ||
      cityParam ||
      areaParam ||
      statusParam ||
      hasEmailParam ||
      qParam ||
      statusFilter !== 'All' ||
      tableSearchQuery.trim()
  );

  // Latest 7 categories + rotated older categories sorted by most recent activity
  const { visible: visibleCategories, hidden: hiddenCategories } = useMemo(
    () => getRecentGroups(leads, 'category', 7),
    [leads]
  );

  // Cities sorted by most recent activity first
  const availableCities = useMemo(
    () => getRecentGroups(leads, 'city', 7).sorted.map((g) => g.name),
    [leads]
  );

  // Status counts scoped to active category/city/extra filters so numbers stay consistent
  const counts = useMemo(() => {
    const scoped = leads.filter((lead) => {
      if (scoreFilter === 'hot' && lead.score < 85) return false;
      if (websiteParam === 'none' && lead.website !== null) return false;
      if (websiteParam === 'has' && !lead.website) return false;
      if (selectedCategory !== 'All' && lead.category !== selectedCategory) return false;
      if (selectedCity !== 'All' && lead.city !== selectedCity) return false;
      if (areaParam && lead.area !== areaParam) return false;
      if (emailFilter === 'has_email' && !lead.email) return false;
      if (emailFilter === 'missing_email' && Boolean(lead.email)) return false;
      return true;
    });

    return {
      All: scoped.length,
      'New Lead': scoped.filter((l) => l.status === 'New Lead').length,
      Contacted: scoped.filter((l) => l.status === 'Contacted').length,
      'Follow Up': scoped.filter((l) => l.status === 'Follow Up').length,
      hot: scoped.filter((l) => l.score >= 85).length,
    };
  }, [leads, scoreFilter, websiteParam, selectedCategory, selectedCity, areaParam, emailFilter]);

  const filteredLeads = useMemo(() => {
    const q = (tableSearchQuery || qParam).trim().toLowerCase();
    return leads.filter((lead) => {
      if (activeStatus !== 'All' && lead.status !== activeStatus) return false;
      if (scoreFilter === 'hot' && lead.score < 85) return false;
      if (websiteParam === 'none' && lead.website !== null) return false;
      if (websiteParam === 'has' && !lead.website) return false;
      if (selectedCategory !== 'All' && lead.category !== selectedCategory) return false;
      if (selectedCity !== 'All' && lead.city !== selectedCity) return false;
      if (areaParam && lead.area !== areaParam) return false;
      if ((emailFilter === 'has_email' || hasEmailParam === 'true') && !lead.email) return false;
      if (emailFilter === 'missing_email' && Boolean(lead.email)) return false;
      if (q) {
        const hay = [
          lead.company,
          lead.category,
          lead.city,
          lead.area,
          lead.owner || '',
          lead.phone,
          lead.email || '',
        ]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [
    leads,
    activeStatus,
    scoreFilter,
    websiteParam,
    selectedCategory,
    selectedCity,
    areaParam,
    emailFilter,
    hasEmailParam,
    tableSearchQuery,
    qParam,
  ]);

  const updateParam = (key, value) => {
    const next = new URLSearchParams(searchParams);
    if (!value || value === 'All') {
      next.delete(key);
    } else {
      next.set(key, value);
    }
    setSearchParams(next);
  };

  const handleClearFilters = () => {
    setStatusFilter('All');
    setTableSearchQuery('');
    setSearchParams({});
  };

  const activeExtraBadges = useMemo(() => {
    const badges = [];
    if (scoreFilter === 'hot') badges.push('HOT Leads (85+)');
    if (websiteParam === 'none') badges.push('No Website');
    if (websiteParam === 'has') badges.push('Has Website');
    if (hasEmailParam === 'true') badges.push('Has Email');
    if (areaParam) badges.push(`Area: ${areaParam}`);
    if (qParam) badges.push(`Search: "${qParam}"`);
    return badges;
  }, [scoreFilter, websiteParam, hasEmailParam, areaParam, qParam]);

  const activeDrawerLead = useMemo(() => {
    if (selectedLead) return selectedLead;
    if (!leadIdParam) return null;
    return leads.find((l) => String(l.id) === String(leadIdParam)) || null;
  }, [selectedLead, leadIdParam, leads]);

  const filterSummary = useMemo(() => {
    const parts = [];
    parts.push(selectedCategory === 'All' ? 'All Categories' : selectedCategory);
    if (selectedCity !== 'All') parts.push(selectedCity);
    if (areaParam) parts.push(areaParam);
    if (activeStatus !== 'All') parts.push(activeStatus);
    if (scoreFilter === 'hot') parts.push('HOT 85+');
    if (websiteParam === 'none') parts.push('No Website');
    if (websiteParam === 'has') parts.push('Has Website');
    if (emailFilter === 'has_email') parts.push('Has Email');
    return parts.join(' • ');
  }, [selectedCategory, selectedCity, areaParam, activeStatus, scoreFilter, websiteParam, emailFilter]);

  return (
    <>
      <div className="space-y-4">
        {/* Category Isolation Pills + City Filter */}
        <LeadsWorkspaceFilters
          totalCount={leads.length}
          visibleCategories={visibleCategories}
          hiddenCategories={hiddenCategories}
          selectedCategory={selectedCategory}
          onSelectCategory={(cat) => updateParam('category', cat)}
          cities={availableCities}
          selectedCity={selectedCity}
          onSelectCity={(city) => updateParam('city', city)}
          activeExtraBadges={activeExtraBadges}
          hasAnyFilter={hasAnyFilter}
          onClearFilters={handleClearFilters}
        />

        {/* Status Tabs + Hot Count */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#F0D5DC]/80 bg-white p-4 shadow-[0_1px_2px_rgba(46,11,22,0.04),0_6px_20px_rgba(46,11,22,0.04)] dark:border-[#322d3d] dark:bg-[#1c1a22] dark:shadow-[0_4px_24px_rgba(0,0,0,0.35)]">
          <div className="flex flex-wrap items-center gap-2">
            {STATUS_TABS.map((tab) => {
              const active = activeStatus === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => {
                    setStatusFilter(tab);
                    if (statusParam) updateParam('status', null);
                  }}
                  className={[
                    'inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold transition',
                    active
                      ? 'bg-[#8B1E3F] text-white dark:bg-[#A8284F]'
                      : 'border border-[#F0D5DC] bg-[#FBF4F6] text-[#6E4E58] hover:border-[#F7B5C3] hover:text-[#8B1E3F] dark:border-[#322d3d] dark:bg-[#24212c] dark:text-[#c4bed0] dark:hover:border-[#F7B5C3]/50 dark:hover:text-[#F7B5C3]',
                  ].join(' ')}
                >
                  <span>{tab}</span>
                  <span
                    className={[
                      'rounded-full px-1.5 py-0.5 text-[10px] font-bold tabular-nums',
                      active
                        ? 'bg-white/20 text-white'
                        : 'bg-white text-[#8B1E3F] dark:bg-[#1c1a22] dark:text-[#F7B5C3]',
                    ].join(' ')}
                  >
                    {counts[tab]}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {scoringMode === SCORING_MODES.AGENCY_SEO ? (
              <span className="inline-flex select-none cursor-default items-center gap-1.5 rounded-md border border-teal-200/80 bg-teal-50 px-2.5 py-1 text-xs font-medium text-teal-700 dark:border-teal-500/30 dark:bg-teal-500/15 dark:text-teal-300">
                <Globe className="h-3.5 w-3.5 shrink-0" />
                <span>Agency by SEO Mode</span>
              </span>
            ) : (
              <span className="inline-flex select-none cursor-default items-center gap-1.5 rounded-md border border-indigo-200/80 bg-indigo-50 px-2.5 py-1 text-xs font-medium text-indigo-700 dark:border-indigo-500/30 dark:bg-indigo-500/15 dark:text-indigo-300">
                <Palette className="h-3.5 w-3.5 shrink-0" />
                <span>Web Designer Mode</span>
              </span>
            )}

            <span className="inline-flex select-none cursor-default items-center gap-1.5 rounded-md border border-amber-200/80 bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/15 dark:text-amber-300">
              <Flame className="h-3.5 w-3.5 shrink-0 text-orange-500 dark:text-orange-400" />
              <span>
                Hot Leads (85+): <strong className="font-bold tabular-nums">{counts.hot}</strong>
              </span>
            </span>
          </div>
        </div>

        <LeadsTable
          leadsOverride={filteredLeads}
          filterSummary={filterSummary}
          onSelectLead={setSelectedLead}
          onResetFilters={handleClearFilters}
        />
      </div>

      <LeadDetailDrawer
        lead={activeDrawerLead}
        onClose={() => {
          setSelectedLead(null);
          if (leadIdParam) updateParam('leadId', null);
        }}
      />
    </>
  );
}
