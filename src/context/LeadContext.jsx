import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { api, filterLeadsByCriteria } from '../services/api';
import { calculateLeadScore, SCORING_MODES } from '../utils/scoring';
import { useAuth } from './AuthContext';

const LeadContext = createContext(null);

export const DEFAULT_FILTERS = {
  businessType: 'All',
  cities: [],
  reviewsRange: [0, 300],
  minRating: 0,
  websiteFilter: 'all',
};

export function LeadProvider({ children }) {
  const { user, isAuthenticated } = useAuth();
  const authToken = user?.token || null;

  const [leads, setLeads] = useState([]);
  const [history, setHistory] = useState([]);
  const [scoringMode, setScoringModeState] = useState(SCORING_MODES.WEB_DESIGNER);
  const [creditsLeft, setCreditsLeft] = useState(500);
  const [totalCredits, setTotalCredits] = useState(500);

  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [appliedFilters, setAppliedFilters] = useState(DEFAULT_FILTERS);
  const [emailFilter, setEmailFilter] = useState('all');
  const [tableSearchQuery, setTableSearchQuery] = useState('');
  const [globalSearchQuery, setGlobalSearchQuery] = useState('');
  const [activeHistoryId, setActiveHistoryId] = useState(null);

  const [isLoading, setIsLoading] = useState(true);
  const [isScanning, setIsScanning] = useState(false);
  const [lastSearchResult, setLastSearchResult] = useState(null);
  const [toast, setToast] = useState(null);

  const scanTimerRef = useRef(null);
  const toastTimerRef = useRef(null);
  const patchTimersRef = useRef({});

  const [scanStats, setScanStats] = useState({
    progress: 100,
    checked: 0,
    matchesFound: 0,
    newThisRun: 0,
    emailsFound: 0,
    isLive: true,
  });

  const [savedLists, setSavedLists] = useState([]);
  const [exportLogs, setExportLogs] = useState([]);

  const showToast = useCallback((message, type = 'error') => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToast({ id: Date.now(), message, type });
    toastTimerRef.current = setTimeout(() => {
      setToast(null);
    }, 4500);
  }, []);

  const dismissToast = useCallback(() => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToast(null);
  }, []);

  // Load initial persisted state from FastAPI + MySQL scoped to active user token
  useEffect(() => {
    let cancelled = false;
    const patchTimers = patchTimersRef.current;

    // Immediately clear stale state when user logs out or switches accounts
    setLeads([]);
    setHistory([]);
    setSavedLists([]);
    setExportLogs([]);
    setScoringModeState(SCORING_MODES.WEB_DESIGNER);
    setTotalCredits(500);
    setCreditsLeft(500);
    setFilters(DEFAULT_FILTERS);
    setAppliedFilters(DEFAULT_FILTERS);
    setEmailFilter('all');
    setTableSearchQuery('');
    setGlobalSearchQuery('');
    setActiveHistoryId(null);
    setLastSearchResult(null);
    setScanStats({
      progress: 100,
      checked: 0,
      matchesFound: 0,
      newThisRun: 0,
      emailsFound: 0,
      isLive: true,
    });

    if (!isAuthenticated || !authToken || user?.role === 'super_admin') {
      setIsLoading(false);
      return () => {
        cancelled = true;
      };
    }

    async function loadInitialData() {
      setIsLoading(true);
      try {
        const [settingsData, leadsData, historyData, listsData, exportsData] =
          await Promise.all([
            api.getSettings(),
            api.getLeads(),
            api.getSearchHistory(),
            api.getLists(),
            api.getExports(),
          ]);

        if (cancelled) return;

        setScoringModeState(settingsData.scoring_mode || SCORING_MODES.WEB_DESIGNER);
        setTotalCredits(settingsData.monthly_credits ?? 500);
        setCreditsLeft(settingsData.credits_left ?? 500);
        setLeads(leadsData);
        setHistory(historyData);
        setSavedLists(listsData);
        setExportLogs(exportsData);

        if (historyData.length > 0) {
          const latest = historyData[0];
          setScanStats({
            progress: 100,
            checked: latest.checked,
            matchesFound: latest.matched,
            newThisRun: latest.newCount,
            emailsFound: latest.emailsFound ?? 0,
            isLive: true,
          });
        } else {
          setScanStats({
            progress: 100,
            checked: leadsData.length,
            matchesFound: leadsData.length,
            newThisRun: leadsData.filter((l) => l.status === 'New Lead').length,
            emailsFound: leadsData.filter((l) => Boolean(l.email)).length,
            isLive: true,
          });
        }
      } catch (err) {
        if (!cancelled) {
          showToast(err.message || 'Failed to connect to Lead Finder backend.', 'error');
        }
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }

    loadInitialData();

    return () => {
      cancelled = true;
      if (scanTimerRef.current) clearInterval(scanTimerRef.current);
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
      Object.values(patchTimers).forEach((t) => clearTimeout(t));
    };
  }, [authToken, isAuthenticated, showToast]);

  // Keep leads sorted by score descending; fallback to calculateLeadScore only if score missing
  const scoredLeads = useMemo(() => {
    return [...leads]
      .map((lead) => ({
        ...lead,
        score:
          typeof lead.score === 'number'
            ? lead.score
            : calculateLeadScore(lead, scoringMode),
      }))
      .sort((a, b) => b.score - a.score);
  }, [leads, scoringMode]);

  const filteredDashboardLeads = useMemo(() => {
    const combinedQuery = [appliedFilters.searchQuery, tableSearchQuery, globalSearchQuery]
      .filter(Boolean)
      .join(' ')
      .trim();

    return filterLeadsByCriteria(scoredLeads, {
      ...appliedFilters,
      emailFilter,
      searchQuery: combinedQuery,
    });
  }, [scoredLeads, appliedFilters, emailFilter, tableSearchQuery, globalSearchQuery]);

  const runSearch = useCallback(
    async (overrideFilters = null) => {
      if (isScanning) return;

      if (creditsLeft <= 0) {
        showToast('No monthly credits remaining. Reset or upgrade credits in Settings.', 'error');
        return;
      }

      const nextFilters = overrideFilters || filters;
      setIsScanning(true);
      setActiveHistoryId(null);
      setScanStats({
        progress: 12,
        checked: 0,
        matchesFound: 0,
        newThisRun: 0,
        emailsFound: 0,
        isLive: true,
      });

      if (scanTimerRef.current) clearInterval(scanTimerRef.current);
      scanTimerRef.current = setInterval(() => {
        setScanStats((prev) => ({
          ...prev,
          progress: Math.min(90, prev.progress + 11),
        }));
      }, 120);

      try {
        const { run, leads: matchedLeads, creditsLeft: nextCredits } =
          await api.runSearch(nextFilters, { saveLeads: false });

        if (scanTimerRef.current) {
          clearInterval(scanTimerRef.current);
          scanTimerRef.current = null;
        }

        setLastSearchResult({
          runId: run.id,
          businessType: nextFilters.businessType || 'All',
          leads: matchedLeads,
        });

        setAppliedFilters(nextFilters);
        setHistory((prev) => [run, ...prev]);
        setActiveHistoryId(run.id);

        if (typeof nextCredits === 'number') {
          setCreditsLeft(nextCredits);
        }

        setScanStats({
          progress: 100,
          checked: run.checked,
          matchesFound: run.matched,
          newThisRun: run.newCount,
          emailsFound: run.emailsFound ?? matchedLeads.filter((l) => Boolean(l.email)).length,
          isLive: true,
        });
      } catch (err) {
        if (scanTimerRef.current) {
          clearInterval(scanTimerRef.current);
          scanTimerRef.current = null;
        }
        setScanStats((prev) => ({ ...prev, progress: 100 }));
        showToast(err.message || 'Search run failed.', 'error');
      } finally {
        setIsScanning(false);
      }
    },
    [filters, isScanning, creditsLeft, showToast]
  );

  const previewSearchResult = useMemo(() => {
    if (!lastSearchResult) return null;

    const existingPlaceIds = new Set(leads.map((l) => l.googlePlaceId).filter(Boolean));
    const existingPhones = new Set(leads.map((l) => l.phone?.trim()).filter(Boolean));
    const existingCompanyCity = new Set(
      leads.map((l) => `${(l.company || '').trim().toLowerCase()}::${(l.city || '').trim().toLowerCase()}`)
    );

    const scoredPreviewLeads = (lastSearchResult.leads || []).map((item) => ({
      ...item,
      score: calculateLeadScore(item, scoringMode),
    }));

    const duplicateIds = scoredPreviewLeads
      .filter((item) => {
        const key = `${(item.company || '').trim().toLowerCase()}::${(item.city || '').trim().toLowerCase()}`;
        return (
          (item.googlePlaceId && existingPlaceIds.has(item.googlePlaceId)) ||
          (item.phone && existingPhones.has(item.phone.trim())) ||
          existingCompanyCity.has(key)
        );
      })
      .map((item) => item.id);

    return {
      runId: lastSearchResult.runId,
      businessType: lastSearchResult.businessType,
      leads: scoredPreviewLeads,
      duplicateIds,
    };
  }, [lastSearchResult, leads, scoringMode]);

  const importPreviewLeads = useCallback(
    async (selectedLeads) => {
      const { importedCount, skippedCount, leads: savedLeads } =
        await api.bulkImportLeads(selectedLeads);

      if (savedLeads.length > 0) {
        setLeads((prev) => {
          const byId = new Map(prev.map((l) => [l.id, l]));
          savedLeads.forEach((item) => byId.set(item.id, item));
          return Array.from(byId.values());
        });
      }

      setLastSearchResult(null);
      return { importedCount, skippedCount };
    },
    []
  );

  const clearPreviewResults = useCallback(() => {
    setLastSearchResult(null);
  }, []);

  const resetFilters = useCallback(() => {
    if (isScanning) return;
    const clean = {
      businessType: 'All',
      cities: [],
      reviewsRange: [0, 300],
      minRating: 0,
      websiteFilter: 'all',
    };
    setFilters(clean);
    setAppliedFilters(clean);
    setEmailFilter('all');
    setTableSearchQuery('');
    setGlobalSearchQuery('');
    setActiveHistoryId(null);

    const matched = filterLeadsByCriteria(scoredLeads, clean);
    setScanStats({
      progress: 100,
      checked: scoredLeads.length,
      matchesFound: matched.length,
      newThisRun: matched.filter((l) => l.status === 'New Lead').length,
      emailsFound: matched.filter((l) => Boolean(l.email)).length,
      isLive: true,
    });
  }, [scoredLeads, isScanning]);

  const applyHistoryItem = useCallback(
    async (item) => {
      if (isScanning) return;
      const restored = {
        businessType: item.businessType,
        cities: [...item.cities],
        reviewsRange: [...item.reviewsRange],
        minRating: item.minRating,
        websiteFilter: item.websiteFilter,
      };
      setFilters(restored);
      setAppliedFilters(restored);
      setActiveHistoryId(item.id);
      setScanStats({
        progress: 100,
        checked: item.checked,
        matchesFound: item.matched,
        newThisRun: item.newCount ?? 0,
        emailsFound: item.emailsFound ?? 0,
        isLive: false,
      });

      try {
        const { leads: runLeads } = await api.getSearchRunLeads(item.id);
        if (runLeads.length > 0) {
          setLeads((prev) => {
            const byId = new Map(prev.map((l) => [l.id, l]));
            runLeads.forEach((l) => byId.set(l.id, l));
            return Array.from(byId.values());
          });
        }
      } catch (err) {
        showToast(err.message || 'Could not load search run details.', 'error');
      }
    },
    [isScanning, showToast]
  );

  const persistLeadPatch = useCallback(
    (leadId, patch, debounceKey = null) => {
      const execute = async () => {
        try {
          const updated = await api.updateLead(leadId, patch);
          setLeads((prev) => prev.map((l) => (l.id === leadId ? updated : l)));
        } catch (err) {
          showToast(err.message || 'Failed to save lead changes.', 'error');
        }
      };

      if (!debounceKey) {
        execute();
        return;
      }

      const timerKey = `${leadId}:${debounceKey}`;
      if (patchTimersRef.current[timerKey]) {
        clearTimeout(patchTimersRef.current[timerKey]);
      }
      patchTimersRef.current[timerKey] = setTimeout(() => {
        delete patchTimersRef.current[timerKey];
        execute();
      }, 350);
    },
    [showToast]
  );

  const updateLeadStatus = useCallback(
    (leadId, nextStatus) => {
      setLeads((prev) =>
        prev.map((lead) => (lead.id === leadId ? { ...lead, status: nextStatus } : lead))
      );
      persistLeadPatch(leadId, { status: nextStatus });
    },
    [persistLeadPatch]
  );

  const updateLeadOwner = useCallback(
    (leadId, owner) => {
      const trimmed = owner.trim();
      setLeads((prev) =>
        prev.map((lead) =>
          lead.id === leadId ? { ...lead, owner: trimmed ? trimmed : null } : lead
        )
      );
      persistLeadPatch(leadId, { owner: trimmed }, 'owner');
    },
    [persistLeadPatch]
  );

  const updateLeadEmail = useCallback(
    (leadId, email) => {
      const trimmed = email.trim();
      setLeads((prev) =>
        prev.map((lead) =>
          lead.id === leadId
            ? {
                ...lead,
                email: trimmed ? trimmed : null,
                emailSource: trimmed ? 'manual' : 'not_found',
              }
            : lead
        )
      );
      persistLeadPatch(leadId, { email: trimmed }, 'email');
    },
    [persistLeadPatch]
  );

  const retryLeadEmail = useCallback(
    async (leadId) => {
      try {
        const updated = await api.retryLeadEmail(leadId);
        setLeads((prev) => prev.map((l) => (l.id === leadId ? updated : l)));
        if (updated.email) {
          showToast(`Found email (${updated.email}) via ${updated.emailSource === 'website' ? 'website' : 'verified API'}.`, 'success');
        } else {
          showToast('No public email found for this business.', 'error');
        }
        return updated;
      } catch (err) {
        showToast(err.message || 'Email re-scan failed.', 'error');
        return null;
      }
    },
    [showToast]
  );

  const updateLeadNotes = useCallback(
    (leadId, notes) => {
      setLeads((prev) =>
        prev.map((lead) => (lead.id === leadId ? { ...lead, notes } : lead))
      );
      persistLeadPatch(leadId, { notes }, 'notes');
    },
    [persistLeadPatch]
  );

  const setScoringMode = useCallback(
    async (nextMode) => {
      const previous = scoringMode;
      setScoringModeState(nextMode);
      try {
        await api.updateSettings({ scoring_mode: nextMode });
        const refreshedLeads = await api.getLeads();
        setLeads(refreshedLeads);
        showToast(
          `Switched to ${nextMode === SCORING_MODES.WEB_DESIGNER ? 'Web Designer' : 'Agency by SEO'} scoring mode.`,
          'success'
        );
      } catch (err) {
        setScoringModeState(previous);
        showToast(err.message || 'Failed to update scoring mode.', 'error');
      }
    },
    [scoringMode, showToast]
  );

  const addLeadToList = useCallback(
    async (listId, leadId) => {
      try {
        const updatedList = await api.addLeadToList(listId, leadId);
        setSavedLists((prev) => prev.map((l) => (l.id === listId ? updatedList : l)));
      } catch (err) {
        showToast(err.message || 'Failed to save lead to list.', 'error');
      }
    },
    [showToast]
  );

  const createSavedList = useCallback(
    async (name, description = '') => {
      try {
        const created = await api.createList(name.trim(), description.trim());
        setSavedLists((prev) => [created, ...prev]);
        showToast('Saved list created.', 'success');
        return created;
      } catch (err) {
        showToast(err.message || 'Failed to create list.', 'error');
        return null;
      }
    },
    [showToast]
  );

  const deleteSavedList = useCallback(
    async (listId) => {
      try {
        await api.deleteList(listId);
        setSavedLists((prev) => prev.filter((l) => l.id !== listId));
      } catch (err) {
        showToast(err.message || 'Failed to delete list.', 'error');
      }
    },
    [showToast]
  );

  const exportCsv = useCallback(
    async (filterParams = null) => {
      try {
        const params =
          filterParams && !Array.isArray(filterParams)
            ? filterParams
            : {
                ...appliedFilters,
                emailFilter,
                searchQuery: [tableSearchQuery, globalSearchQuery]
                  .filter(Boolean)
                  .join(' ')
                  .trim(),
              };

        await api.downloadLeadsCsv(params);
        const latestExports = await api.getExports();
        setExportLogs(latestExports);
        showToast('CSV exported successfully.', 'success');
      } catch (err) {
        showToast(err.message || 'CSV export failed.', 'error');
      }
    },
    [appliedFilters, emailFilter, tableSearchQuery, globalSearchQuery, showToast]
  );

  const value = {
    leads: scoredLeads,
    filteredDashboardLeads,
    history,
    scoringMode,
    setScoringMode,
    creditsLeft,
    totalCredits,
    filters,
    setFilters,
    appliedFilters,
    emailFilter,
    setEmailFilter,
    tableSearchQuery,
    setTableSearchQuery,
    globalSearchQuery,
    setGlobalSearchQuery,
    activeHistoryId,
    isLoading,
    isScanning,
    lastSearchResult: previewSearchResult,
    importPreviewLeads,
    clearPreviewResults,
    toast,
    dismissToast,
    showToast,
    scanStats,
    runSearch,
    resetFilters,
    applyHistoryItem,
    updateLeadStatus,
    updateLeadOwner,
    updateLeadEmail,
    retryLeadEmail,
    updateLeadNotes,
    savedLists,
    setSavedLists,
    addLeadToList,
    createSavedList,
    deleteSavedList,
    exportLogs,
    exportCsv,
  };

  return <LeadContext.Provider value={value}>{children}</LeadContext.Provider>;
}

export function useLeads() {
  const ctx = useContext(LeadContext);
  if (!ctx) {
    throw new Error('useLeads must be used within a LeadProvider');
  }
  return ctx;
}
