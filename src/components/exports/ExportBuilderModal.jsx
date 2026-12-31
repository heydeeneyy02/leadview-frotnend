import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Download, Globe, Mail, MapPin, Tag, UserCheck, X } from 'lucide-react';
import { getRecentGroups } from '../../utils/recencyGroups';
import CustomSelect from '../common/CustomSelect';

export const BUILDER_COLUMNS = [
  { key: 'company', label: 'Company Name', getValue: (l) => l.company },
  { key: 'category', label: 'Category', getValue: (l) => l.category },
  { key: 'city', label: 'City', getValue: (l) => l.city },
  { key: 'area', label: 'Area', getValue: (l) => l.area || '' },
  { key: 'phone', label: 'Phone', getValue: (l) => l.phone || '' },
  { key: 'email', label: 'Email', getValue: (l) => l.email || 'Not listed' },
  { key: 'website', label: 'Website', getValue: (l) => l.website || 'No Website' },
  { key: 'rating', label: 'Rating', getValue: (l) => l.rating ?? '' },
  { key: 'reviews', label: 'Reviews Count', getValue: (l) => l.reviews ?? 0 },
  { key: 'is24x7', label: '24/7 Open', getValue: (l) => (l.is24x7 ? 'Yes' : 'No') },
  { key: 'score', label: 'Lead Score', getValue: (l) => l.score ?? '' },
  { key: 'status', label: 'Status', getValue: (l) => l.status || 'New Lead' },
  { key: 'notes', label: 'Notes', getValue: (l) => l.notes || '' },
];

const STATUS_OPTIONS = [
  { value: 'All', label: 'All Statuses', icon: UserCheck },
  { value: 'New Lead', label: 'New Lead', dotColor: '#8B1E3F' },
  { value: 'Contacted', label: 'Contacted', dotColor: '#5B21B6' },
  { value: 'Follow Up', label: 'Follow Up', dotColor: '#92400E' },
];

function escapeCsvCell(value) {
  if (value === null || value === undefined) return '';
  const str = String(value);
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function downloadCustomCsvReport({ leads, columnKeys, filename }) {
  const activeCols = BUILDER_COLUMNS.filter((c) => columnKeys.includes(c.key));
  const headers = activeCols.map((c) => c.label);
  const rows = leads.map((lead) => activeCols.map((col) => col.getValue(lead)));

  const csvLines = [
    headers.map(escapeCsvCell).join(','),
    ...rows.map((row) => row.map(escapeCsvCell).join(',')),
  ];

  const csvContent = csvLines.join('\r\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export default function ExportBuilderModal({
  open,
  onClose,
  leads,
  onCustomExport,
}) {
  const [category, setCategory] = useState('All');
  const [city, setCity] = useState('All');
  const [status, setStatus] = useState('All');
  const [websiteFilter, setWebsiteFilter] = useState('all');
  const [hasEmailOnly, setHasEmailOnly] = useState(false);
  const [selectedColumns, setSelectedColumns] = useState(() =>
    BUILDER_COLUMNS.map((c) => c.key)
  );

  const categoryOptions = useMemo(() => {
    const groups = getRecentGroups(leads, 'category', 50).sorted;
    return [
      { value: 'All', label: 'All Categories', icon: Tag },
      ...groups.map((g) => ({
        value: g.name,
        label: `${g.name} (${g.count})`,
        icon: Tag,
      })),
    ];
  }, [leads]);

  const cityOptions = useMemo(() => {
    const groups = getRecentGroups(leads, 'city', 50).sorted;
    return [
      { value: 'All', label: 'All Cities', icon: MapPin },
      ...groups.map((g) => ({
        value: g.name,
        label: `${g.name} (${g.count})`,
        icon: MapPin,
      })),
    ];
  }, [leads]);

  const matchingLeads = useMemo(() => {
    return leads.filter((lead) => {
      if (category !== 'All' && lead.category !== category) return false;
      if (city !== 'All' && lead.city !== city) return false;
      if (status !== 'All' && lead.status !== status) return false;
      if (websiteFilter === 'no_website' && lead.website !== null) return false;
      if (websiteFilter === 'has_website' && !lead.website) return false;
      if (hasEmailOnly && !lead.email) return false;
      return true;
    });
  }, [leads, category, city, status, websiteFilter, hasEmailOnly]);

  const toggleColumn = (key) => {
    setSelectedColumns((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    );
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (matchingLeads.length === 0 || selectedColumns.length === 0) return;

    onCustomExport({
      filters: {
        category,
        city,
        status,
        websiteFilter,
        hasEmailOnly,
      },
      columnKeys: selectedColumns,
      matchedLeads: matchingLeads,
    });
    onClose();
  };

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#221016]/50 backdrop-blur-[2px]"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.2 }}
            role="dialog"
            aria-modal="true"
            aria-labelledby="export-builder-title"
            className="relative z-10 max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[#E5C8D3] bg-white p-6 shadow-2xl dark:border-[#322d3d] dark:bg-[#1c1a22]"
          >
            <div className="flex items-start justify-between gap-3 border-b border-[#F0D5DC] pb-4 dark:border-[#322d3d]">
              <div>
                <h3
                  id="export-builder-title"
                  className="text-base font-bold text-[#221016] dark:text-[#f5f3f7]"
                >
                  Custom CSV Report Builder
                </h3>
                <p className="mt-0.5 text-xs text-[#6E4E58] dark:text-[#c4bed0]">
                  Filter leads and choose exact columns for your tailored CSV export.
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close modal"
                className="rounded-lg p-1.5 text-[#6E4E58] transition hover:bg-[#FDF2F4] hover:text-[#8B1E3F] dark:text-[#c4bed0] dark:hover:bg-[#24212c]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-4 space-y-4">
              {/* Row 1: Category, City, Status */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-[#221016] dark:text-[#f5f3f7]">
                    Category
                  </label>
                  <CustomSelect
                    id="export-category"
                    value={category}
                    onChange={setCategory}
                    options={categoryOptions}
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-[#221016] dark:text-[#f5f3f7]">
                    City
                  </label>
                  <CustomSelect
                    id="export-city"
                    value={city}
                    onChange={setCity}
                    options={cityOptions}
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-[#221016] dark:text-[#f5f3f7]">
                    Status
                  </label>
                  <CustomSelect
                    id="export-status"
                    value={status}
                    onChange={setStatus}
                    options={STATUS_OPTIONS}
                  />
                </div>
              </div>

              {/* Row 2: Website Filter + Has Email Only Toggle */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <span className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-[#221016] dark:text-[#f5f3f7]">
                    <Globe className="h-3.5 w-3.5 text-[#8B1E3F] dark:text-[#F7B5C3]" />
                    Website Filter
                  </span>
                  <div className="grid grid-cols-3 gap-1 rounded-xl border border-[#E5C8D3] bg-[#FBF4F6] p-1 dark:border-[#322d3d] dark:bg-[#141318]">
                    {[
                      { id: 'all', label: 'All' },
                      { id: 'no_website', label: 'No Website' },
                      { id: 'has_website', label: 'Has Website' },
                    ].map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setWebsiteFilter(opt.id)}
                        className={[
                          'rounded-lg px-2 py-1.5 text-[11px] font-semibold transition',
                          websiteFilter === opt.id
                            ? 'bg-[#8B1E3F] text-white'
                            : 'text-[#5D3F4B] hover:text-[#8B1E3F] dark:text-[#c4bed0]',
                        ].join(' ')}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex items-end">
                  <button
                    type="button"
                    role="switch"
                    aria-checked={hasEmailOnly}
                    onClick={() => setHasEmailOnly((v) => !v)}
                    className={[
                      'flex h-[42px] w-full items-center justify-between rounded-xl border px-3.5 text-xs font-semibold transition',
                      hasEmailOnly
                        ? 'border-[#10B981]/50 bg-[#ECFDF5] text-[#047857] dark:border-[#10B981]/40 dark:bg-[#0E261E] dark:text-[#34D399]'
                        : 'border-[#E5C8D3] bg-[#FBF4F6] text-[#5D3F4B] hover:border-[#C995A7] dark:border-[#322d3d] dark:bg-[#141318] dark:text-[#c4bed0]',
                    ].join(' ')}
                  >
                    <span className="inline-flex items-center gap-2">
                      <Mail className="h-3.5 w-3.5" />
                      Has Email Only
                    </span>
                    <span
                      className={[
                        'relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors',
                        hasEmailOnly
                          ? 'bg-[#10B981]'
                          : 'bg-[#DFBCC8] dark:bg-[#322d3d]',
                      ].join(' ')}
                    >
                      <span
                        className={[
                          'inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform',
                          hasEmailOnly ? 'translate-x-4.5' : 'translate-x-1',
                        ].join(' ')}
                      />
                    </span>
                  </button>
                </div>
              </div>

              {/* Selectable Columns Checklist */}
              <div className="rounded-xl border border-[#F0D5DC] bg-[#FBF4F6]/70 p-3.5 dark:border-[#322d3d] dark:bg-[#141318]/70">
                <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold text-[#221016] dark:text-[#f5f3f7]">
                    CSV Columns ({selectedColumns.length}/{BUILDER_COLUMNS.length})
                  </span>
                  <div className="flex items-center gap-2 text-[11px] font-semibold">
                    <button
                      type="button"
                      onClick={() =>
                        setSelectedColumns(BUILDER_COLUMNS.map((c) => c.key))
                      }
                      className="text-[#8B1E3F] hover:underline dark:text-[#F7B5C3]"
                    >
                      Select All
                    </button>
                    <span className="opacity-30">|</span>
                    <button
                      type="button"
                      onClick={() => setSelectedColumns([])}
                      className="text-[#6E4E58] hover:underline dark:text-[#c4bed0]"
                    >
                      Clear
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {BUILDER_COLUMNS.map((col) => {
                    const checked = selectedColumns.includes(col.key);
                    return (
                      <button
                        key={col.key}
                        type="button"
                        onClick={() => toggleColumn(col.key)}
                        className={[
                          'flex items-center gap-2 rounded-lg border px-2.5 py-1.5 text-left text-xs font-medium transition',
                          checked
                            ? 'border-[#F7B5C3] bg-white text-[#221016] dark:border-[#6E263D] dark:bg-[#24212c] dark:text-[#f5f3f7]'
                            : 'border-transparent bg-white/50 text-[#6E4E58] hover:bg-white dark:bg-[#1c1a22]/60 dark:text-[#c4bed0]',
                        ].join(' ')}
                      >
                        <span
                          className={[
                            'flex h-4 w-4 shrink-0 items-center justify-center rounded border transition',
                            checked
                              ? 'border-[#8B1E3F] bg-[#8B1E3F] text-white'
                              : 'border-[#C995A7] bg-white dark:border-[#4A2030] dark:bg-[#1c1a22]',
                          ].join(' ')}
                        >
                          {checked && <Check className="h-3 w-3" />}
                        </span>
                        <span className="truncate">{col.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Live Match Count Preview */}
              <div className="flex items-center justify-between rounded-xl border border-[#F0D5DC] bg-[#FDF2F4]/80 px-4 py-3 text-xs dark:border-[#322d3d] dark:bg-[#24212c]">
                <span className="font-semibold text-[#5D3F4B] dark:text-[#c4bed0]">
                  <strong className="tabular-nums text-[#8B1E3F] dark:text-[#F7B5C3]">
                    {matchingLeads.length}
                  </strong>{' '}
                  lead{matchingLeads.length === 1 ? '' : 's'} match your filters
                </span>
                <span className="rounded-full bg-[#8B1E3F] px-2.5 py-0.5 text-[11px] font-bold tabular-nums text-white">
                  {selectedColumns.length} cols
                </span>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={onClose}
                  className="h-10 rounded-xl border border-[#DFBCC8] bg-white px-4 text-xs font-semibold text-[#5D3F4B] transition hover:bg-[#FDF2F4] dark:border-[#322d3d] dark:bg-[#24212c] dark:text-[#c4bed0]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={
                    matchingLeads.length === 0 || selectedColumns.length === 0
                  }
                  className="inline-flex h-10 items-center gap-2 rounded-xl bg-gradient-to-b from-[#AD2B52] to-[#731633] px-5 text-xs font-semibold text-white shadow-[0_6px_16px_-4px_rgba(139,30,63,0.42)] transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Download CSV Report</span>
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
