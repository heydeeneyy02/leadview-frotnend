import { useMemo, useState } from 'react';
import { AnimatePresence, MotionConfig } from 'framer-motion';
import { Bookmark, Plus, Search } from 'lucide-react';
import { useLeads } from '../context/LeadContext';
import { api } from '../services/api';
import { exportLeadsToCsv } from '../utils/exportCsv';
import LeadDetailDrawer from '../components/dashboard/LeadDetailDrawer';
import SavedListsKpiRow from '../components/saved-lists/SavedListsKpiRow';
import SavedListCard from '../components/saved-lists/SavedListCard';
import ListFormModal from '../components/saved-lists/ListFormModal';
import ListDetailView from '../components/saved-lists/ListDetailView';
import QuickAddLeadsModal from '../components/saved-lists/QuickAddLeadsModal';

const LIST_META_KEY = 'leadfinder_saved_list_meta';

function readListMeta() {
  try {
    const parsed = JSON.parse(localStorage.getItem(LIST_META_KEY) || '{}');
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export default function SavedListsPage() {
  const {
    savedLists,
    setSavedLists,
    leads,
    scoringMode,
    createSavedList,
    deleteSavedList,
    addLeadToList,
    updateLeadStatus,
    showToast,
  } = useLeads();

  const [listSearch, setListSearch] = useState('');
  const [listMeta, setListMeta] = useState(() => readListMeta());
  const [formModalState, setFormModalState] = useState(null);
  const [activeListId, setActiveListId] = useState(null);
  const [addLeadsOpen, setAddLeadsOpen] = useState(false);
  const [drawerLead, setDrawerLead] = useState(null);

  const enrichedLists = useMemo(() => {
    return savedLists.map((list) => {
      const override = listMeta[list.id] || {};
      return {
        ...list,
        name: override.name ?? list.name,
        description: override.description ?? list.description,
        colorId: override.colorId ?? 'rose',
      };
    });
  }, [savedLists, listMeta]);

  const filteredLists = useMemo(() => {
    const q = listSearch.trim().toLowerCase();
    if (!q) return enrichedLists;
    return enrichedLists.filter(
      (l) =>
        l.name.toLowerCase().includes(q) ||
        (l.description || '').toLowerCase().includes(q)
    );
  }, [enrichedLists, listSearch]);

  const kpis = useMemo(() => {
    const uniqueLeadIds = new Set(enrichedLists.flatMap((l) => l.leadIds || []));
    const organizedLeads = leads.filter((l) => uniqueLeadIds.has(l.id));
    const hotCount = organizedLeads.filter((l) => l.score >= 85).length;

    return {
      totalLists: enrichedLists.length,
      totalOrganizedLeads: uniqueLeadIds.size,
      outreachReadyHot: hotCount,
    };
  }, [enrichedLists, leads]);

  const persistMeta = (id, patch) => {
    setListMeta((prev) => {
      const next = { ...prev, [id]: { ...(prev[id] || {}), ...patch } };
      try {
        localStorage.setItem(LIST_META_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  };

  const handleFormSubmit = async ({ name, description, colorId }) => {
    if (formModalState?.mode === 'rename' && formModalState.list) {
      persistMeta(formModalState.list.id, { name, description, colorId });
      showToast(`List renamed to "${name}".`, 'success');
      return;
    }

    const created = await createSavedList(name, description);
    if (created?.id) {
      persistMeta(created.id, { colorId });
    }
  };

  const activeList = useMemo(
    () => enrichedLists.find((l) => l.id === activeListId) || null,
    [enrichedLists, activeListId]
  );

  const activeListLeads = useMemo(() => {
    if (!activeList) return [];
    return leads.filter((l) => (activeList.leadIds || []).includes(l.id));
  }, [activeList, leads]);

  const handleRemoveLeadFromList = async (leadId) => {
    if (!activeList) return;
    try {
      await api.removeLeadFromList(activeList.id, leadId);
      setSavedLists((prev) =>
        prev.map((l) =>
          l.id === activeList.id
            ? {
                ...l,
                leadIds: (l.leadIds || []).filter((id) => id !== leadId),
              }
            : l
        )
      );
      showToast('Lead removed from list.', 'success');
    } catch (err) {
      showToast(err.message || 'Failed to remove lead from list.', 'error');
    }
  };

  const handleBulkAddToActiveList = async (leadIds) => {
    if (!activeList || leadIds.length === 0) return;
    await Promise.all(leadIds.map((id) => addLeadToList(activeList.id, id)));
    showToast(
      `Added ${leadIds.length} lead${leadIds.length === 1 ? '' : 's'} to "${activeList.name}".`,
      'success'
    );
  };

  return (
    <MotionConfig reducedMotion="user">
      {activeList ? (
        <>
          <ListDetailView
            list={activeList}
            listLeads={activeListLeads}
            onBack={() => setActiveListId(null)}
            onStatusChange={updateLeadStatus}
            onRemoveLead={handleRemoveLeadFromList}
            onOpenAddLeads={() => setAddLeadsOpen(true)}
            onSelectLead={setDrawerLead}
          />

          <QuickAddLeadsModal
            open={addLeadsOpen}
            list={activeList}
            allLeads={leads}
            existingLeadIds={activeList.leadIds}
            onClose={() => setAddLeadsOpen(false)}
            onAddLeads={handleBulkAddToActiveList}
          />

          <LeadDetailDrawer
            lead={drawerLead}
            onClose={() => setDrawerLead(null)}
          />
        </>
      ) : (
        <div className="space-y-5">
          {/* Top Action Bar (No Duplicate Title) */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative w-full sm:w-72">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#6E4E58] dark:text-[#c4bed0]" />
              <input
                type="search"
                value={listSearch}
                onChange={(e) => setListSearch(e.target.value)}
                placeholder="Filter saved lists by name..."
                className="h-10 w-full rounded-xl border border-[#E5C8D3] bg-white pl-8 pr-3 text-xs text-[#221016] placeholder-[#6E4E58]/70 outline-none transition focus:border-[#8B1E3F] focus:ring-2 focus:ring-[#8B1E3F]/15 dark:border-[#322d3d] dark:bg-[#1c1a22] dark:text-[#f5f3f7] dark:placeholder-[#c4bed0]/70 dark:focus:border-[#F7B5C3]"
              />
            </div>

            <button
              type="button"
              onClick={() => setFormModalState({ mode: 'create' })}
              className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-gradient-to-b from-[#AD2B52] to-[#731633] px-4 text-xs font-semibold text-white shadow-[0_6px_16px_-4px_rgba(139,30,63,0.42),inset_0_1px_0_rgba(255,255,255,0.22)] transition hover:-translate-y-[1px] hover:brightness-110"
            >
              <Plus className="h-4 w-4" />
              <span>Create New List</span>
            </button>
          </div>

          {/* Animated Summary Row */}
          <SavedListsKpiRow
            totalLists={kpis.totalLists}
            totalOrganizedLeads={kpis.totalOrganizedLeads}
            outreachReadyHot={kpis.outreachReadyHot}
            scoringMode={scoringMode}
          />

          {/* Responsive Saved List Cards Grid or Empty State */}
          {enrichedLists.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#E5C8D3] bg-white px-6 py-14 text-center shadow-[0_1px_2px_rgba(46,11,22,0.04)] dark:border-[#322d3d] dark:bg-[#1c1a22]">
              <Bookmark className="mx-auto h-8 w-8 text-[#8B1E3F] dark:text-[#F7B5C3]" />
              <h3 className="mt-3 text-sm font-bold text-[#221016] dark:text-[#f5f3f7]">
                No saved lists yet
              </h3>
              <p className="mt-1 text-xs text-[#6E4E58] dark:text-[#c4bed0]">
                Create your first outreach campaign list to organize prospects and track progress.
              </p>
              <button
                type="button"
                onClick={() => setFormModalState({ mode: 'create' })}
                className="mt-4 inline-flex h-9 items-center gap-1.5 rounded-xl bg-gradient-to-b from-[#AD2B52] to-[#731633] px-4 text-xs font-semibold text-white shadow-sm transition hover:brightness-110"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Create Your First List</span>
              </button>
            </div>
          ) : filteredLists.length === 0 ? (
            <div className="rounded-2xl border border-[#F0D5DC] bg-white px-6 py-10 text-center text-xs text-[#6E4E58] dark:border-[#322d3d] dark:bg-[#1c1a22] dark:text-[#c4bed0]">
              No saved lists match &ldquo;{listSearch}&rdquo;.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
              <AnimatePresence>
                {filteredLists.map((list, idx) => {
                  const listLeads = leads.filter((l) =>
                    (list.leadIds || []).includes(l.id)
                  );
                  return (
                    <SavedListCard
                      key={list.id}
                      list={list}
                      listLeads={listLeads}
                      index={idx}
                      onOpen={() => setActiveListId(list.id)}
                      onExport={() =>
                        exportLeadsToCsv(
                          listLeads,
                          list.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')
                        )
                      }
                      onRename={() =>
                        setFormModalState({ mode: 'rename', list })
                      }
                      onDelete={() => deleteSavedList(list.id)}
                    />
                  );
                })}
              </AnimatePresence>
            </div>
          )}

          {/* Create / Rename Modal */}
          <ListFormModal
            key={
              formModalState
                ? `${formModalState.mode}-${formModalState.list?.id || 'new'}`
                : 'closed'
            }
            open={Boolean(formModalState)}
            mode={formModalState?.mode || 'create'}
            initialValues={formModalState?.list || null}
            onClose={() => setFormModalState(null)}
            onSubmit={handleFormSubmit}
          />
        </div>
      )}
    </MotionConfig>
  );
}
