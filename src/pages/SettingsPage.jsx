import { useState } from 'react';
import { MotionConfig } from 'framer-motion';
import { useLeads } from '../context/LeadContext';
import { SCORING_MODES } from '../utils/scoring';
import ScoringModeSelector from '../components/settings/ScoringModeSelector';
import PlanCreditsCard from '../components/settings/PlanCreditsCard';
import OutreachPreferencesCard from '../components/settings/OutreachPreferencesCard';
import WorkspaceDataCard from '../components/settings/WorkspaceDataCard';

export default function SettingsPage() {
  const {
    scoringMode,
    setScoringMode,
    creditsLeft,
    totalCredits,
    history,
    leads,
    exportLogs,
    showToast,
  } = useLeads();

  const [prefsResetSignal, setPrefsResetSignal] = useState(0);

  const handleSelectMode = async (nextMode) => {
    if (nextMode === scoringMode) return;
    await setScoringMode(nextMode);
    const label =
      nextMode === SCORING_MODES.AGENCY_SEO
        ? 'Agency by SEO Mode'
        : 'Web Designer Mode';
    showToast(`Switched to ${label} — lead scores recalculated.`, 'success');
  };

  const handleClearSearchHistory = () => {
    try {
      const existing = JSON.parse(
        localStorage.getItem('leadfinder_deleted_history_ids') || '[]'
      );
      const merged = Array.from(
        new Set([
          ...(Array.isArray(existing) ? existing : []),
          ...history.map((h) => h.id),
        ])
      );
      localStorage.setItem(
        'leadfinder_deleted_history_ids',
        JSON.stringify(merged)
      );
    } catch {
      // Ignore storage errors
    }
    showToast('Search history logs cleared.', 'success');
  };

  const handleClearExportHistory = () => {
    try {
      const existing = JSON.parse(
        localStorage.getItem('leadfinder_deleted_export_ids') || '[]'
      );
      const merged = Array.from(
        new Set([
          ...(Array.isArray(existing) ? existing : []),
          ...exportLogs.map((e) => e.id),
        ])
      );
      localStorage.setItem(
        'leadfinder_deleted_export_ids',
        JSON.stringify(merged)
      );
      localStorage.removeItem('leadfinder_custom_export_logs');
    } catch {
      // Ignore storage errors
    }
    showToast('CSV export history cleared.', 'success');
  };

  const handleResetPreferences = async () => {
    try {
      localStorage.setItem('leadfinder_daily_goal', '15');
      localStorage.setItem('leadfinder_page_size', '50');
      localStorage.setItem('leadfinder_default_website_filter', 'auto');
    } catch {
      // Ignore storage errors
    }
    setPrefsResetSignal((n) => n + 1);
    if (scoringMode !== SCORING_MODES.WEB_DESIGNER) {
      await setScoringMode(SCORING_MODES.WEB_DESIGNER);
    }
    showToast('UI preferences reset to defaults.', 'success');
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <ScoringModeSelector
          scoringMode={scoringMode}
          onSelectMode={handleSelectMode}
        />

        <PlanCreditsCard
          creditsLeft={creditsLeft}
          totalCredits={totalCredits}
          scansCount={history.length}
          leadsCount={leads.length}
          exportsCount={exportLogs.length}
        />

        <OutreachPreferencesCard
          scoringMode={scoringMode}
          onShowToast={showToast}
          resetSignal={prefsResetSignal}
        />

        <WorkspaceDataCard
          onClearSearchHistory={handleClearSearchHistory}
          onClearExportHistory={handleClearExportHistory}
          onResetPreferences={handleResetPreferences}
        />
      </div>
    </MotionConfig>
  );
}
