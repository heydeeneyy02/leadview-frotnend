import { useEffect, useState } from 'react';
import {
  BookmarkPlus,
  Check,
  Copy,
  ExternalLink,
  Mail,
  MapPin,
  MessageCircle,
  RefreshCw,
  Send,
  Star,
  Target,
  User,
  X,
} from 'lucide-react';
import { LEAD_STATUSES } from '../../data/mockLeads';
import { useLeads } from '../../context/LeadContext';
import { CategoryBadgeIcon } from '../../utils/categoryIcons';
import CustomSelect from '../common/CustomSelect';
import ScoreRing from './ScoreRing';

const STATUS_BUTTON_STYLES = {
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

const EMAIL_SOURCE_BADGE = {
  website: {
    label: 'Website',
    cls: 'bg-[#ECFDF5] text-[#047857] border-[#10B981]/30 dark:bg-[#0E261E] dark:text-[#34D399] dark:border-[#10B981]/30',
  },
  enrichment_api: {
    label: 'Verified API',
    cls: 'bg-[#EDE9FE] text-[#5B21B6] border-[#DDD6FE] dark:bg-[#251A3E] dark:text-[#C4B5FD] dark:border-[#433070]',
  },
  manual: {
    label: 'Manual',
    cls: 'bg-[#FDF6EC] text-[#92400E] border-[#C89B6D]/35 dark:bg-[#2B1F16] dark:text-[#D9B084] dark:border-[#C89B6D]/30',
  },
  not_found: {
    label: 'Not Found',
    cls: 'bg-[#F3F4F6] text-[#6E4E58] border-[#E5E7EB] dark:bg-[#24212c] dark:text-[#c4bed0] dark:border-[#322d3d]',
  },
};

const OWNER_NAME_REGEX = /^[A-Za-z][A-Za-z\s.'-]{1,79}$/;
const EMAIL_REGEX = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;

function validateOwner(val) {
  const trimmed = (val || '').trim();
  if (!trimmed) return '';
  if (!OWNER_NAME_REGEX.test(trimmed)) {
    return 'Please enter a valid name (letters only, no numbers).';
  }
  return '';
}

function validateEmail(val) {
  const trimmed = (val || '').trim();
  if (!trimmed) return '';
  if (!EMAIL_REGEX.test(trimmed)) {
    return 'Please enter a valid email address (e.g., name@company.com).';
  }
  return '';
}

export default function LeadDetailDrawer({ lead, onClose }) {
  const {
    leads,
    updateLeadStatus,
    updateLeadOwner,
    updateLeadEmail,
    retryLeadEmail,
    updateLeadNotes,
    savedLists,
    addLeadToList,
  } = useLeads();

  const liveLead = leads.find((l) => l.id === lead?.id) || lead;

  const [copiedPhone, setCopiedPhone] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [retryingEmail, setRetryingEmail] = useState(false);
  const [selectedListId, setSelectedListId] = useState(savedLists[0]?.id || '');
  const [savedNotice, setSavedNotice] = useState(false);

  const [prevLeadId, setPrevLeadId] = useState(liveLead?.id ?? null);
  const [ownerDraft, setOwnerDraft] = useState(liveLead?.owner || '');
  const [emailDraft, setEmailDraft] = useState(liveLead?.email || '');
  const [ownerTouched, setOwnerTouched] = useState(false);
  const [emailTouched, setEmailTouched] = useState(false);
  const [ownerError, setOwnerError] = useState('');
  const [emailError, setEmailError] = useState('');

  if ((liveLead?.id ?? null) !== prevLeadId) {
    setPrevLeadId(liveLead?.id ?? null);
    setOwnerDraft(liveLead?.owner || '');
    setEmailDraft(liveLead?.email || '');
    setOwnerTouched(false);
    setEmailTouched(false);
    setOwnerError('');
    setEmailError('');
  }

  useEffect(() => {
    if (!liveLead) return;
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [liveLead, onClose]);

  if (!liveLead) return null;

  const whatsappDigits = (liveLead.phone || '').replace(/\D/g, '');
  const whatsappUrl = `https://wa.me/${whatsappDigits}`;
  const hasEmail = Boolean(emailDraft.trim()) && !validateEmail(emailDraft);

  const handleOwnerChange = (e) => {
    const next = e.target.value;
    setOwnerDraft(next);
    const err = validateOwner(next);
    if (ownerTouched) {
      setOwnerError(err);
    }
    if (!err) {
      updateLeadOwner(liveLead.id, next.trim());
    }
  };

  const handleOwnerBlur = () => {
    setOwnerTouched(true);
    const err = validateOwner(ownerDraft);
    setOwnerError(err);
    if (!err) {
      updateLeadOwner(liveLead.id, ownerDraft.trim());
    }
  };

  const handleEmailChange = (e) => {
    const next = e.target.value;
    setEmailDraft(next);
    const err = validateEmail(next);
    if (emailTouched) {
      setEmailError(err);
    }
    if (!err) {
      updateLeadEmail(liveLead.id, next.trim());
    }
  };

  const handleEmailBlur = () => {
    setEmailTouched(true);
    const err = validateEmail(emailDraft);
    setEmailError(err);
    if (!err) {
      updateLeadEmail(liveLead.id, emailDraft.trim());
    }
  };

  const handleCopyPhone = async () => {
    try {
      await navigator.clipboard.writeText(liveLead.phone);
    } catch {
      // Clipboard fallback
    }
    setCopiedPhone(true);
    setTimeout(() => setCopiedPhone(false), 1800);
  };

  const handleCopyEmail = async () => {
    if (!hasEmail) return;
    try {
      await navigator.clipboard.writeText(liveLead.email);
    } catch {
      // Clipboard fallback
    }
    setCopiedEmail(true);
    setTimeout(() => setCopiedEmail(false), 1800);
  };

  const handleSaveToList = () => {
    if (!selectedListId) return;
    addLeadToList(selectedListId, liveLead.id);
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 1800);
  };

  const handleRetryEmail = async () => {
    if (retryingEmail) return;
    setRetryingEmail(true);
    const updated = await retryLeadEmail(liveLead.id);
    if (updated?.email) {
      setEmailDraft(updated.email);
      setEmailError('');
    }
    setRetryingEmail(false);
  };

  const sourceMeta = EMAIL_SOURCE_BADGE[liveLead.emailSource] || EMAIL_SOURCE_BADGE.not_found;

  const listOptions = savedLists.map((list) => ({
    value: list.id,
    label: list.name,
  }));

  const currentListAlreadyHasLead = savedLists
    .find((l) => l.id === selectedListId)
    ?.leadIds.includes(liveLead.id);

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label={`Details for ${liveLead.company}`}
    >
      {/* Blurred light backdrop */}
      <div
        className="fixed inset-0 bg-[#221016]/35 backdrop-blur-[2px] transition-opacity dark:bg-black/55"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Slide-over panel */}
      <div className="animate-drawer-in relative z-10 flex h-full w-full max-w-[420px] flex-col border-l border-[#F0D5DC] bg-white shadow-[-12px_0_40px_rgba(46,11,22,0.14)] dark:border-[#322d3d] dark:bg-[#1c1a22] dark:shadow-[-12px_0_40px_rgba(0,0,0,0.55)]">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-[#F0D5DC] bg-[#FBF4F6] px-5 py-4 dark:border-[#322d3d] dark:bg-[#141318]">
          <div className="flex min-w-0 items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FDF2F4] text-[#8B1E3F] ring-1 ring-[#F7B5C3] dark:bg-[#24212c] dark:text-[#F7B5C3] dark:ring-[#322d3d]">
              <CategoryBadgeIcon category={liveLead.category} className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <h2 className="truncate text-base font-bold text-[#221016] dark:text-[#f5f3f7]">
                {liveLead.company}
              </h2>
              <p className="mt-0.5 flex items-center gap-1 text-xs text-[#6E4E58] dark:text-[#c4bed0]">
                <MapPin className="h-3 w-3 shrink-0" />
                <span className="truncate">
                  {liveLead.area}, {liveLead.city} • {liveLead.category}
                </span>
              </p>
              <div className="mt-1.5 flex items-center gap-2 text-xs">
                <span className="inline-flex items-center gap-1 rounded-md bg-white px-2 py-0.5 font-semibold text-[#221016] ring-1 ring-[#F0D5DC] dark:bg-[#24212c] dark:text-[#f5f3f7] dark:ring-[#322d3d]">
                  <Star className="h-3 w-3 fill-[#F59E0B] text-[#F59E0B]" />
                  {liveLead.rating.toFixed(1)}
                </span>
                <span className="tabular-nums text-[#6E4E58] dark:text-[#c4bed0]">
                  {liveLead.reviews} reviews
                </span>
                <span
                  className={[
                    'rounded-full px-2 py-0.5 text-[10px] font-semibold',
                    liveLead.is24x7
                      ? 'bg-[#DCFCE7] text-[#166534] dark:bg-[#133322] dark:text-[#6EE7B7]'
                      : 'bg-[#F3F4F6] text-[#4B5563] dark:bg-[#24212c] dark:text-[#c4bed0]',
                  ].join(' ')}
                >
                  {liveLead.is24x7 ? '24/7 Open' : 'Standard Hours'}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <ScoreRing score={liveLead.score} />
            <button
              type="button"
              onClick={onClose}
              aria-label="Close lead details"
              className="rounded-lg p-1.5 text-[#6E4E58] transition hover:bg-[#FDF2F4] hover:text-[#8B1E3F] dark:text-[#c4bed0] dark:hover:bg-[#24212c] dark:hover:text-[#F7B5C3]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 space-y-4 overflow-y-auto p-5">
          {/* Status Selector */}
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#221016] dark:text-[#f5f3f7]">
              Outreach Status
            </label>
            <CustomSelect
              value={liveLead.status}
              onChange={(val) => updateLeadStatus(liveLead.id, val)}
              options={STATUS_OPTIONS}
              buttonClassName={`font-semibold ${STATUS_BUTTON_STYLES[liveLead.status] || ''}`}
            />
          </div>

          {/* Quick Actions */}
          <div>
            <span className="mb-2 block text-xs font-semibold text-[#221016] dark:text-[#f5f3f7]">
              Quick Actions
            </span>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={handleCopyPhone}
                className="inline-flex h-9 items-center justify-center gap-1.5 rounded-xl border border-[#F0D5DC] bg-white px-3 text-xs font-semibold text-[#221016] transition hover:border-[#F7B5C3] hover:bg-[#FDF2F4] hover:text-[#8B1E3F] dark:border-[#322d3d] dark:bg-[#24212c] dark:text-[#f5f3f7] dark:hover:border-[#F7B5C3]/50 dark:hover:text-[#F7B5C3]"
              >
                {copiedPhone ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[#166534] dark:text-[#6EE7B7]" />
                    <span className="text-[#166534] dark:text-[#6EE7B7]">Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5 text-[#8B1E3F] dark:text-[#F7B5C3]" />
                    <span>Copy Phone</span>
                  </>
                )}
              </button>

              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-9 items-center justify-center gap-1.5 rounded-xl border border-[#BBF7D0] bg-[#DCFCE7]/70 px-3 text-xs font-semibold text-[#166534] transition hover:bg-[#DCFCE7] dark:border-[#1E4E35] dark:bg-[#133322] dark:text-[#6EE7B7] dark:hover:bg-[#19422C]"
              >
                <MessageCircle className="h-3.5 w-3.5" />
                <span>WhatsApp</span>
              </a>

              <button
                type="button"
                disabled={!hasEmail}
                onClick={handleCopyEmail}
                className="inline-flex h-9 items-center justify-center gap-1.5 rounded-xl border border-[#F0D5DC] bg-white px-3 text-xs font-semibold text-[#221016] transition hover:border-[#F7B5C3] hover:bg-[#FDF2F4] hover:text-[#8B1E3F] disabled:cursor-not-allowed disabled:opacity-45 dark:border-[#322d3d] dark:bg-[#24212c] dark:text-[#f5f3f7] dark:hover:border-[#F7B5C3]/50 dark:hover:text-[#F7B5C3]"
              >
                {copiedEmail ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[#166534] dark:text-[#6EE7B7]" />
                    <span className="text-[#166534] dark:text-[#6EE7B7]">Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5 text-[#8B1E3F] dark:text-[#F7B5C3]" />
                    <span>Copy Email</span>
                  </>
                )}
              </button>

              {hasEmail ? (
                <a
                  href={`mailto:${liveLead.email}`}
                  className="inline-flex h-9 items-center justify-center gap-1.5 rounded-xl border border-[#F0D5DC] bg-[#FDF2F4] px-3 text-xs font-semibold text-[#8B1E3F] transition hover:border-[#F7B5C3] hover:bg-[#FCE7EC] dark:border-[#322d3d] dark:bg-[#24212c] dark:text-[#F7B5C3] dark:hover:bg-[#2d2938]"
                >
                  <Send className="h-3.5 w-3.5" />
                  <span>Send Email</span>
                </a>
              ) : (
                <button
                  type="button"
                  disabled
                  className="inline-flex h-9 cursor-not-allowed items-center justify-center gap-1.5 rounded-xl border border-[#F0D5DC] bg-[#FBF4F6] px-3 text-xs font-semibold text-[#6E4E58] opacity-50 dark:border-[#322d3d] dark:bg-[#24212c] dark:text-[#c4bed0]"
                >
                  <Send className="h-3.5 w-3.5" />
                  <span>Send Email</span>
                </button>
              )}
            </div>

            {liveLead.website ? (
              <a
                href={liveLead.website}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2.5 flex h-10 w-full items-center justify-center gap-2 rounded-xl border border-[#F0D5DC] bg-[#FBF4F6] px-3 text-xs font-semibold text-[#8B1E3F] transition hover:border-[#F7B5C3] hover:bg-[#FDF2F4] dark:border-[#322d3d] dark:bg-[#24212c] dark:text-[#F7B5C3] dark:hover:bg-[#2d2938]"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                <span className="truncate">
                  Visit {liveLead.website.replace(/^https?:\/\//, '')}
                </span>
              </a>
            ) : (
              <div className="mt-2.5 flex items-center gap-2.5 rounded-xl border border-[#F7B5C3] bg-[#FDF2F4] px-3.5 py-2.5 text-xs dark:border-[#6E263D] dark:bg-[#24212c]">
                <Target className="h-4 w-4 shrink-0 text-[#8B1E3F] dark:text-[#F7B5C3]" />
                <div>
                  <div className="font-bold text-[#8B1E3F] dark:text-[#F7B5C3]">
                    No Website - High Opportunity
                  </div>
                  <div className="text-[11px] text-[#6E4E58] dark:text-[#c4bed0]">
                    Strong candidate for a new conversion-focused website.
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Editable Owner Name */}
          <div>
            <label
              htmlFor="drawer-owner-input"
              className="mb-1.5 block text-xs font-semibold text-[#221016] dark:text-[#f5f3f7]"
            >
              Owner / Decision Maker
            </label>
            <div className="relative">
              <User className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#6E4E58] dark:text-[#c4bed0]" />
              <input
                id="drawer-owner-input"
                type="text"
                value={ownerDraft}
                onChange={handleOwnerChange}
                onBlur={handleOwnerBlur}
                placeholder="Not listed"
                aria-invalid={Boolean(ownerError)}
                className={[
                  'h-10 w-full rounded-xl border bg-white pl-9 pr-3 text-xs font-medium text-[#221016] placeholder-[#6E4E58]/60 outline-none transition dark:bg-[#24212c] dark:text-[#f5f3f7] dark:placeholder-[#c4bed0]/60',
                  ownerError
                    ? 'border-[#DC2626] ring-2 ring-[#DC2626]/20 dark:border-[#F87171] dark:ring-[#F87171]/20'
                    : 'border-[#F0D5DC] focus:border-[#8B1E3F] focus:ring-2 focus:ring-[#8B1E3F]/15 dark:border-[#322d3d] dark:focus:border-[#F7B5C3]',
                ].join(' ')}
              />
            </div>
            {ownerError && (
              <p className="mt-1 text-[11px] font-medium text-[#DC2626] dark:text-[#F87171]">
                {ownerError}
              </p>
            )}
          </div>

          {/* Editable Email ID */}
          <div>
            <div className="mb-1.5 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <label
                  htmlFor="drawer-email-input"
                  className="text-xs font-semibold text-[#221016] dark:text-[#f5f3f7]"
                >
                  Email ID
                </label>
                <span
                  className={`inline-flex rounded-full border px-2 py-0.5 text-[10px] font-semibold ${sourceMeta.cls}`}
                >
                  {sourceMeta.label}
                </span>
              </div>

              {!hasEmail && (
                <button
                  type="button"
                  disabled={retryingEmail}
                  onClick={handleRetryEmail}
                  className="inline-flex items-center gap-1 rounded-lg border border-[#F0D5DC] bg-[#FDF2F4] px-2 py-0.5 text-[11px] font-semibold text-[#8B1E3F] transition hover:border-[#F7B5C3] hover:bg-[#FCE7EC] disabled:opacity-50 dark:border-[#322d3d] dark:bg-[#24212c] dark:text-[#F7B5C3] dark:hover:bg-[#2d2938]"
                >
                  <RefreshCw className={`h-3 w-3 ${retryingEmail ? 'animate-spin' : ''}`} />
                  <span>{retryingEmail ? 'Scanning...' : 'Re-scan Email'}</span>
                </button>
              )}
            </div>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#6E4E58] dark:text-[#c4bed0]" />
              <input
                id="drawer-email-input"
                type="email"
                value={emailDraft}
                onChange={handleEmailChange}
                onBlur={handleEmailBlur}
                placeholder="Not listed"
                aria-invalid={Boolean(emailError)}
                className={[
                  'h-10 w-full rounded-xl border bg-white pl-9 pr-3 text-xs font-medium text-[#221016] placeholder-[#6E4E58]/60 outline-none transition dark:bg-[#24212c] dark:text-[#f5f3f7] dark:placeholder-[#c4bed0]/60',
                  emailError
                    ? 'border-[#DC2626] ring-2 ring-[#DC2626]/20 dark:border-[#F87171] dark:ring-[#F87171]/20'
                    : 'border-[#F0D5DC] focus:border-[#8B1E3F] focus:ring-2 focus:ring-[#8B1E3F]/15 dark:border-[#322d3d] dark:focus:border-[#F7B5C3]',
                ].join(' ')}
              />
            </div>
            {emailError && (
              <p className="mt-1 text-[11px] font-medium text-[#DC2626] dark:text-[#F87171]">
                {emailError}
              </p>
            )}
          </div>

          {/* Notes */}
          <div>
            <label
              htmlFor="drawer-notes-input"
              className="mb-1.5 block text-xs font-semibold text-[#221016] dark:text-[#f5f3f7]"
            >
              Outreach Notes
            </label>
            <textarea
              id="drawer-notes-input"
              rows={3}
              value={liveLead.notes || ''}
              onChange={(e) => updateLeadNotes(liveLead.id, e.target.value)}
              placeholder="Add call notes, pitch angle, or follow-up details..."
              className="w-full resize-none rounded-xl border border-[#F0D5DC] bg-white p-3 text-xs leading-relaxed text-[#221016] placeholder-[#6E4E58]/60 outline-none transition focus:border-[#8B1E3F] focus:ring-2 focus:ring-[#8B1E3F]/15 dark:border-[#322d3d] dark:bg-[#24212c] dark:text-[#f5f3f7] dark:placeholder-[#c4bed0]/60 dark:focus:border-[#F7B5C3]"
            />
          </div>

          {/* Save to List */}
          <div className="rounded-xl border border-[#F0D5DC] bg-[#FBF4F6] p-3.5 dark:border-[#322d3d] dark:bg-[#141318]">
            <label className="mb-2 block text-xs font-semibold text-[#221016] dark:text-[#f5f3f7]">
              Save to List
            </label>
            <div className="flex items-center gap-2">
              <CustomSelect
                value={selectedListId}
                onChange={setSelectedListId}
                options={listOptions}
                className="flex-1"
              />
              <button
                type="button"
                onClick={handleSaveToList}
                disabled={!selectedListId}
                className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#9B2347] to-[#741633] px-3.5 text-xs font-semibold text-white shadow-xs transition hover:-translate-y-[1px] hover:shadow-md active:translate-y-0 disabled:opacity-50 dark:from-[#A8284F] dark:to-[#8B1E3F]"
              >
                {savedNotice || currentListAlreadyHasLead ? (
                  <>
                    <Check className="h-3.5 w-3.5" />
                    <span>{savedNotice ? 'Saved!' : 'In List'}</span>
                  </>
                ) : (
                  <>
                    <BookmarkPlus className="h-3.5 w-3.5" />
                    <span>Save</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
