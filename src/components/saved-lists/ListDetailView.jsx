import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  Download,
  ExternalLink,
  Mail,
  Plus,
  Search,
  X,
} from 'lucide-react';
import { LEAD_STATUSES } from '../../data/mockLeads';
import { getCategoryIcon } from '../../utils/categoryIcons';
import { exportLeadsToCsv } from '../../utils/exportCsv';
import CustomSelect from '../common/CustomSelect';
import ScoreRing from '../dashboard/ScoreRing';

const STATUS_STYLES = {
  'New Lead':
    'bg-[#FCE7EC] text-[#8B1E3F] border-[#F7B5C3] dark:bg-[#3A1422] dark:text-[#F7B5C3] dark:border-[#6E263D]',
  Contacted:
    'bg-[#EDE9FE] text-[#5B21B6] border-[#DDD6FE] dark:bg-[#251A3E] dark:text-[#C4B5FD] dark:border-[#433070]',
  'Follow Up':
    'bg-[#FEF3C7] text-[#92400E] border-[#FDE68A] dark:bg-[#352410] dark:text-[#FCD34D] dark:border-[#63431B]',
};

const STATUS_OPTIONS = LEAD_STATUSES.map((st) => ({
  value: st,
  label: st,
  dotColor:
    st === 'New Lead' ? '#8B1E3F' : st === 'Contacted' ? '#5B21B6' : '#92400E',
}));

export default function ListDetailView({
  list,
  listLeads,
  onBack,
  onStatusChange,
  onRemoveLead,
  onOpenAddLeads,
  onSelectLead,
}) {
  const [query, setQuery] = useState('');

  const filteredLeads = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return listLeads;
    return listLeads.filter((lead) =>
      [
        lead.company,
        lead.category,
        lead.city,
        lead.area,
        lead.phone,
        lead.email || '',
        lead.status,
      ]
        .join(' ')
        .toLowerCase()
        .includes(q)
    );
  }, [listLeads, query]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
      className="space-y-4"
    >
      {/* Detail Header */}
      <div className="flex flex-col gap-4 rounded-2xl border border-[#E5C8D3] bg-white p-5 shadow-[0_1px_2px_rgba(46,11,22,0.04),0_6px_20px_rgba(46,11,22,0.04)] dark:border-[#322d3d] dark:bg-[#1c1a22] sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#8B1E3F] transition hover:text-[#6E1631] dark:text-[#F7B5C3] dark:hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Lists</span>
          </button>

          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            <h2 className="text-lg font-extrabold text-[#221016] dark:text-[#f5f3f7]">
              {list.name}
            </h2>
            <span className="rounded-full bg-[#FDF2F4] px-2.5 py-0.5 text-xs font-bold tabular-nums text-[#8B1E3F] ring-1 ring-[#F7B5C3] dark:bg-[#24212c] dark:text-[#F7B5C3] dark:ring-[#322d3d]">
              {listLeads.length} lead{listLeads.length === 1 ? '' : 's'}
            </span>
          </div>

          {list.description && (
            <p className="text-xs text-[#6E4E58] dark:text-[#c4bed0]">
              {list.description}
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onOpenAddLeads}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-[#DFBCC8] bg-white px-3.5 text-xs font-semibold text-[#8B1E3F] transition hover:border-[#8B1E3F] hover:bg-[#FDF2F4] dark:border-[#4A2030] dark:bg-[#24212c] dark:text-[#F7B5C3]"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add Leads</span>
          </button>

          <button
            type="button"
            disabled={listLeads.length === 0}
            onClick={() =>
              exportLeadsToCsv(
                listLeads,
                list.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')
              )
            }
            className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-gradient-to-b from-[#AD2B52] to-[#731633] px-4 text-xs font-semibold text-white shadow-sm transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Export List CSV</span>
          </button>
        </div>
      </div>

      {/* Table Card */}
      <div className="rounded-2xl border border-[#E5C8D3] bg-white shadow-[0_1px_2px_rgba(46,11,22,0.04),0_6px_20px_rgba(46,11,22,0.04)] dark:border-[#322d3d] dark:bg-[#1c1a22]">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#F0D5DC] px-5 py-3.5 dark:border-[#322d3d]">
          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#6E4E58] dark:text-[#c4bed0]" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter leads in this list..."
              className="h-9 w-full rounded-xl border border-[#F0D5DC] bg-[#FBF4F6] pl-8 pr-3 text-xs text-[#221016] placeholder-[#6E4E58]/70 outline-none focus:border-[#8B1E3F] dark:border-[#322d3d] dark:bg-[#24212c] dark:text-[#f5f3f7]"
            />
          </div>
          <span className="text-xs tabular-nums text-[#6E4E58] dark:text-[#c4bed0]">
            Showing {filteredLeads.length} of {listLeads.length}
          </span>
        </div>

        <div className="table-wrapper">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-[#E5C8D3] bg-[#F7ECEF] text-[10px] font-bold uppercase tracking-wider text-[#5D3F4B] dark:border-[#322d3d] dark:bg-[#24212c] dark:text-[#c4bed0]">
                <th className="px-3 py-2.5">Score</th>
                <th className="px-3 py-2.5">Company</th>
                <th className="px-3 py-2.5">Phone &amp; Email</th>
                <th className="px-3 py-2.5">Area</th>
                <th className="px-3 py-2.5">Website</th>
                <th className="px-3 py-2.5">Status</th>
                <th className="px-3 py-2.5 text-right">Remove</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F0D5DC]/70 text-xs dark:divide-[#322d3d]/80">
              {filteredLeads.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center">
                    <p className="text-sm font-semibold text-[#221016] dark:text-[#f5f3f7]">
                      {listLeads.length === 0
                        ? 'No leads in this list yet'
                        : 'No matching leads in this list'}
                    </p>
                    <p className="mt-1 text-xs text-[#6E4E58] dark:text-[#c4bed0]">
                      Click Add Leads to pick prospects from your saved CRM leads.
                    </p>
                  </td>
                </tr>
              ) : (
                filteredLeads.map((lead) => {
                  const CategoryIcon = getCategoryIcon(lead.category);
                  return (
                    <tr
                      key={lead.id}
                      onClick={() => onSelectLead(lead)}
                      className="cursor-pointer transition-colors hover:bg-[#FDF2F4]/70 dark:hover:bg-[#24212c]/70"
                    >
                      <td className="whitespace-nowrap px-3 py-2.5">
                        <ScoreRing score={lead.score} />
                      </td>

                      <td className="px-3 py-2.5">
                        <div className="flex items-center gap-2.5">
                          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#FDF2F4] text-[#8B1E3F] ring-1 ring-[#F7B5C3]/70 dark:bg-[#24212c] dark:text-[#F7B5C3] dark:ring-[#322d3d]">
                            <CategoryIcon className="h-4 w-4" />
                          </div>
                          <div className="min-w-0">
                            <div className="max-w-[175px] truncate text-[13px] font-semibold text-[#221016] dark:text-[#f5f3f7]">
                              {lead.company}
                            </div>
                            <div className="text-[11px] text-[#6E4E58] dark:text-[#c4bed0]">
                              {lead.category} • {lead.city}
                            </div>
                          </div>
                        </div>
                      </td>

                      <td className="whitespace-nowrap px-3 py-2.5">
                        <div className="font-mono text-[11px] tabular-nums text-[#221016] dark:text-[#f5f3f7]">
                          {lead.phone || 'No phone'}
                        </div>
                        <div className="mt-0.5 flex items-center gap-1 text-[10px] text-[#6E4E58] dark:text-[#c4bed0]">
                          <Mail className="h-2.5 w-2.5 shrink-0 opacity-75" />
                          <span className="max-w-[150px] truncate">
                            {lead.email || 'Not listed'}
                          </span>
                        </div>
                      </td>

                      <td className="whitespace-nowrap px-3 py-2.5 text-[#5D3F4B] dark:text-[#c4bed0]">
                        {lead.area || '-'}
                      </td>

                      <td
                        className="whitespace-nowrap px-3 py-2.5"
                        onClick={(e) => e.stopPropagation()}
                      >
                        {lead.website ? (
                          <a
                            href={lead.website}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 font-semibold text-[#8B1E3F] hover:underline dark:text-[#F7B5C3]"
                          >
                            <span className="max-w-[110px] truncate">
                              {lead.website.replace(/^https?:\/\//, '')}
                            </span>
                            <ExternalLink className="h-3 w-3 shrink-0" />
                          </a>
                        ) : (
                          <span className="inline-flex rounded-full border border-[#F0D5DC] bg-[#FBF4F6] px-2 py-0.5 text-[11px] font-medium text-[#6E4E58] dark:border-[#322d3d] dark:bg-[#24212c] dark:text-[#c4bed0]">
                            No Website
                          </span>
                        )}
                      </td>

                      <td
                        className="whitespace-nowrap px-3 py-2.5"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <CustomSelect
                          value={lead.status}
                          onChange={(nextStatus) =>
                            onStatusChange(lead.id, nextStatus)
                          }
                          options={STATUS_OPTIONS}
                          variant="pill"
                          buttonClassName={STATUS_STYLES[lead.status]}
                          ariaLabel={`Status for ${lead.company}`}
                        />
                      </td>

                      <td
                        className="whitespace-nowrap px-3 py-2.5 text-right"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          type="button"
                          onClick={() => onRemoveLead(lead.id)}
                          aria-label={`Remove ${lead.company} from ${list.name}`}
                          title="Remove from this list"
                          className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-transparent text-[#6E4E58] transition hover:border-[#F0D5DC] hover:bg-[#FDF2F4] hover:text-[#8B1E3F] dark:text-[#c4bed0] dark:hover:border-[#322d3d] dark:hover:bg-[#24212c]"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </motion.div>
  );
}
