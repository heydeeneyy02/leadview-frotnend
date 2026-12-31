import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, MotionConfig } from 'framer-motion';
import {
  ArrowRight,
  ChevronDown,
  Download,
  Filter,
  HelpCircle,
  Keyboard,
  Lightbulb,
  Mail,
  MessageSquare,
  Search,
  Send,
} from 'lucide-react';
import { useLeads } from '../context/LeadContext';
import CustomSelect from '../components/common/CustomSelect';

const QUICK_START_STEPS = [
  {
    step: 'Step 1',
    title: 'Search Leads',
    description:
      'Enter any business category & city on /search. Keep Reviews Range on 0 - Unlimited for high-volume categories like Hotels.',
    to: '/search',
    cta: 'Open Search',
    icon: Search,
  },
  {
    step: 'Step 2',
    title: 'Filter & Score',
    description:
      'Switch between Web Designer Mode and Agency by SEO Mode, then isolate niches, status, or email availability on /leads.',
    to: '/leads',
    cta: 'Open Leads',
    icon: Filter,
  },
  {
    step: 'Step 3',
    title: 'Export & Outreach',
    description:
      'Organize high-intent prospects into Saved Lists or download filter-aware CSV Exports for your outreach campaigns.',
    to: '/exports',
    cta: 'Open Exports',
    icon: Download,
  },
];

const SHORTCUTS = [
  { keys: 'Ctrl + K', label: 'Open Global Lead Quick Search from any page' },
  { keys: 'Esc', label: 'Close open dropdowns, popovers, or modals' },
  { keys: 'Enter', label: 'Run Search Leads from the Search Configuration inputs' },
];

const FAQS = [
  {
    q: 'How are monthly credits calculated?',
    a: 'Each live discovery scan deducts a small number of monthly credits (typically 1-10 credits based on matched results) from your 500-credit monthly quota. Credits reset at the start of each billing cycle, and failed/blocked scans do not deduct credits.',
  },
  {
    q: 'Why do some leads show "Not listed" for email?',
    a: 'LeadFinder never fabricates or guesses email addresses. During every scan, our 3-tier discovery pipeline crawls public business websites (/contact, /about) and optional enrichment providers. If no verified public email is found, it stays "Not listed" until you add one manually or re-scan.',
  },
  {
    q: 'How do CSV exports respect my active filters and selections?',
    a: 'Clicking Download CSV on the Leads page exports only your checked rows if 1+ checkboxes are selected, or all leads matching your active category pill, city filter, status tab, Has Email toggle, and search query across all pages.',
  },
  {
    q: 'How do I switch scoring modes or reset workspace data?',
    a: 'Go to Settings (/settings) to toggle between Web Designer Mode (No Website = Hot) and Agency by SEO Mode (Has Website = Bonus). From the Data & Cache Controls card in Settings, you can also clear history logs or reset UI preferences.',
  },
];

const SUPPORT_CATEGORIES = [
  { value: 'Bug Report', label: 'Bug Report' },
  { value: 'Billing / Credits', label: 'Billing / Credits' },
  { value: 'Feature Request', label: 'Feature Request' },
  { value: 'General Help', label: 'General Help' },
];

const CARD_CLASS =
  'rounded-2xl border border-[#E5C8D3] bg-white p-5 shadow-[0_1px_2px_rgba(46,11,22,0.04),0_6px_20px_rgba(46,11,22,0.04)] dark:border-[#322d3d] dark:bg-[#1c1a22] dark:shadow-[0_4px_24px_rgba(0,0,0,0.35)]';

export default function HelpPage() {
  const { showToast } = useLeads();
  const [openFaqIdx, setOpenFaqIdx] = useState(0);
  const [category, setCategory] = useState('General Help');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');

  const handleSubmitSupport = (e) => {
    e.preventDefault();
    if (!subject.trim() || !message.trim()) {
      showToast('Please enter both a subject and a message.', 'error');
      return;
    }
    showToast('Support request received! Our team will get back to you shortly.', 'success');
    setSubject('');
    setMessage('');
    setCategory('General Help');
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="space-y-5">
        {/* Page Header */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
          className="flex items-center gap-3"
        >
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FDF2F4] text-[#8B1E3F] ring-1 ring-[#F7B5C3] dark:bg-[#24212c] dark:text-[#F7B5C3] dark:ring-[#322d3d]">
            <HelpCircle className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-xl font-extrabold tracking-tight text-[#221016] dark:text-[#f5f3f7]">
              Help &amp; Support
            </h2>
            <p className="text-xs text-[#6E4E58] dark:text-[#c4bed0]">
              Quick guides, FAQs, keyboard shortcuts, and direct support for LeadFinder.
            </p>
          </div>
        </motion.div>

        {/* Quick Start Guide (3-Step Cards) */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {QUICK_START_STEPS.map((item, idx) => {
            const Icon = item.icon;
            return (
              <motion.div
                key={item.step}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.28, delay: idx * 0.06 }}
                className={`${CARD_CLASS} flex flex-col justify-between transition hover:-translate-y-0.5 hover:border-[#C995A7] dark:hover:border-[#6E263D]`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full bg-[#FCE7EC] px-2.5 py-0.5 text-[11px] font-bold text-[#8B1E3F] dark:bg-[#3A1422] dark:text-[#F7B5C3]">
                      {item.step}
                    </span>
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#FDF2F4] text-[#8B1E3F] dark:bg-[#24212c] dark:text-[#F7B5C3]">
                      <Icon className="h-4 w-4" />
                    </div>
                  </div>

                  <h3 className="mt-3 text-sm font-bold text-[#221016] dark:text-[#f5f3f7]">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#5D3F4B] dark:text-[#c4bed0]">
                    {item.description}
                  </p>
                </div>

                <Link
                  to={item.to}
                  className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#8B1E3F] hover:underline dark:text-[#F7B5C3]"
                >
                  <span>{item.cta}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </motion.div>
            );
          })}
        </div>

        {/* Middle Row: Keyboard Shortcuts & Scoring Tips + FAQ */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* Keyboard Shortcuts & Pro Tips */}
          <motion.section
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.1 }}
            className={`${CARD_CLASS} lg:col-span-5`}
          >
            <div className="flex items-center gap-2">
              <Keyboard className="h-4 w-4 text-[#8B1E3F] dark:text-[#F7B5C3]" />
              <h3 className="text-base font-bold text-[#221016] dark:text-[#f5f3f7]">
                Keyboard Shortcuts &amp; Pro Tips
              </h3>
            </div>

            <div className="mt-4 space-y-2.5">
              {SHORTCUTS.map((sc) => (
                <div
                  key={sc.keys}
                  className="flex items-center justify-between gap-3 rounded-xl border border-[#F0D5DC] bg-[#FBF4F6] px-3 py-2.5 text-xs dark:border-[#322d3d] dark:bg-[#141318]/70"
                >
                  <span className="text-[#5D3F4B] dark:text-[#c4bed0]">{sc.label}</span>
                  <kbd className="shrink-0 rounded-md border border-[#DFBCC8] bg-white px-2 py-0.5 font-mono text-[11px] font-semibold text-[#8B1E3F] dark:border-[#322d3d] dark:bg-[#24212c] dark:text-[#F7B5C3]">
                    {sc.keys}
                  </kbd>
                </div>
              ))}
            </div>

            <div className="mt-4 rounded-xl border border-[#F7B5C3]/70 bg-[#FDF2F4]/70 p-3.5 dark:border-[#6E263D] dark:bg-[#24212c]/70">
              <div className="flex items-center gap-1.5 text-xs font-bold text-[#8B1E3F] dark:text-[#F7B5C3]">
                <Lightbulb className="h-3.5 w-3.5" />
                <span>Choosing Your Scoring Mode</span>
              </div>
              <p className="mt-1 text-[11px] leading-relaxed text-[#5D3F4B] dark:text-[#c4bed0]">
                Use <strong>Web Designer Mode</strong> when pitching new websites to local businesses missing a site. Switch to <strong>Agency by SEO Mode</strong> when targeting established businesses that already have a website.
              </p>
            </div>
          </motion.section>

          {/* Interactive FAQ Accordion */}
          <motion.section
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.14 }}
            className={`${CARD_CLASS} lg:col-span-7`}
          >
            <h3 className="text-base font-bold text-[#221016] dark:text-[#f5f3f7]">
              Frequently Asked Questions
            </h3>
            <p className="mt-0.5 text-xs text-[#6E4E58] dark:text-[#c4bed0]">
              Everything you need to know about credits, email discovery, and exports.
            </p>

            <div className="mt-4 space-y-2.5">
              {FAQS.map((item, idx) => {
                const isOpen = openFaqIdx === idx;
                return (
                  <div
                    key={item.q}
                    className="overflow-hidden rounded-xl border border-[#F0D5DC] bg-[#FBF4F6] dark:border-[#322d3d] dark:bg-[#141318]/70"
                  >
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => setOpenFaqIdx(isOpen ? -1 : idx)}
                      className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left text-xs font-bold text-[#221016] transition hover:text-[#8B1E3F] dark:text-[#f5f3f7] dark:hover:text-[#F7B5C3]"
                    >
                      <span>{item.q}</span>
                      <ChevronDown
                        className={`h-4 w-4 shrink-0 transition-transform duration-200 ${
                          isOpen ? 'rotate-180 text-[#8B1E3F] dark:text-[#F7B5C3]' : ''
                        }`}
                      />
                    </button>

                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.2 }}
                          className="overflow-hidden"
                        >
                          <div className="border-t border-[#F0D5DC]/70 px-4 py-3 text-xs leading-relaxed text-[#5D3F4B] dark:border-[#322d3d] dark:text-[#c4bed0]">
                            {item.a}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </motion.section>
        </div>

        {/* Contact Support / Report a Bug Form */}
        <motion.section
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.18 }}
          className={CARD_CLASS}
        >
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#F0D5DC] pb-4 dark:border-[#322d3d]">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#FDF2F4] text-[#8B1E3F] dark:bg-[#24212c] dark:text-[#F7B5C3]">
                <MessageSquare className="h-4 w-4" />
              </div>
              <div>
                <h3 className="text-base font-bold text-[#221016] dark:text-[#f5f3f7]">
                  Contact Support / Report a Bug
                </h3>
                <p className="text-xs text-[#6E4E58] dark:text-[#c4bed0]">
                  Need help with a scan or billing? Send us a message directly.
                </p>
              </div>
            </div>

            <a
              href="mailto:support@leadfinder.com"
              className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-[#DFBCC8] bg-white px-3.5 text-xs font-semibold text-[#8B1E3F] transition hover:border-[#8B1E3F] hover:bg-[#FDF2F4] dark:border-[#4A2030] dark:bg-[#24212c] dark:text-[#F7B5C3]"
            >
              <Mail className="h-3.5 w-3.5" />
              <span>Email Support</span>
            </a>
          </div>

          <form onSubmit={handleSubmitSupport} className="mt-4 space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#221016] dark:text-[#f5f3f7]">
                  Category
                </label>
                <CustomSelect
                  id="support-category"
                  value={category}
                  onChange={setCategory}
                  options={SUPPORT_CATEGORIES}
                />
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="support-subject"
                  className="mb-1.5 block text-xs font-semibold text-[#221016] dark:text-[#f5f3f7]"
                >
                  Subject
                </label>
                <input
                  id="support-subject"
                  type="text"
                  required
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="Brief summary of your question or issue..."
                  className="h-10 w-full rounded-xl border border-[#DFBCC8] bg-white px-3 text-xs text-[#221016] outline-none transition focus:border-[#8B1E3F] focus:ring-2 focus:ring-[#8B1E3F]/15 dark:border-[#322d3d] dark:bg-[#24212c] dark:text-[#f5f3f7] dark:focus:border-[#F7B5C3]"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="support-message"
                className="mb-1.5 block text-xs font-semibold text-[#221016] dark:text-[#f5f3f7]"
              >
                Message
              </label>
              <textarea
                id="support-message"
                rows={4}
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Describe the steps, category, or account details..."
                className="w-full rounded-xl border border-[#DFBCC8] bg-white px-3 py-2.5 text-xs text-[#221016] outline-none transition focus:border-[#8B1E3F] focus:ring-2 focus:ring-[#8B1E3F]/15 dark:border-[#322d3d] dark:bg-[#24212c] dark:text-[#f5f3f7] dark:focus:border-[#F7B5C3]"
              />
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                className="inline-flex h-10 items-center gap-2 rounded-xl bg-gradient-to-b from-[#AD2B52] to-[#731633] px-5 text-xs font-semibold text-white shadow-[0_6px_16px_-4px_rgba(139,30,63,0.42)] transition hover:brightness-110"
              >
                <Send className="h-3.5 w-3.5" />
                <span>Send Support Request</span>
              </button>
            </div>
          </form>
        </motion.section>
      </div>
    </MotionConfig>
  );
}
