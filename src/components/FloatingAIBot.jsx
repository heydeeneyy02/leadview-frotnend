import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Minimize2, Send, X } from 'lucide-react';
import { api } from '../services/api';

const QUICK_PROMPTS = [
  'Summarize my leads',
  'Draft a cold email pitch',
  'Tips for Web Designer Mode',
];

function formatTime(date) {
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export default function FloatingAIBot() {
  const [open, setOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState(() => [
    {
      id: 'welcome',
      role: 'assistant',
      text: 'Hi! I am your LeadFinder Assistant. Ask me to summarize your leads, draft a cold email pitch, or share scoring mode tips.',
      time: formatTime(new Date()),
    },
  ]);

  const threadRef = useRef(null);
  const inputRef = useRef(null);

  // Hide floating widget cleanly whenever LeadDetailDrawer is open
  useEffect(() => {
    const checkDrawer = () => {
      const hasDrawer = Boolean(
        document.querySelector('[role="dialog"][aria-label^="Details for "]')
      );
      setDrawerOpen(hasDrawer);
    };

    checkDrawer();
    const observer = new MutationObserver(checkDrawer);
    observer.observe(document.body, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, []);

  // Auto-scroll to latest message
  useEffect(() => {
    if (open && threadRef.current) {
      threadRef.current.scrollTop = threadRef.current.scrollHeight;
    }
  }, [messages, loading, open]);

  // Focus input when opening chat
  useEffect(() => {
    if (open && !drawerOpen) {
      const t = setTimeout(() => inputRef.current?.focus(), 160);
      return () => clearTimeout(t);
    }
  }, [open, drawerOpen]);

  const sendMessage = async (rawText) => {
    const trimmed = (rawText ?? input).trim();
    if (!trimmed || loading) return;

    const userMsg = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: trimmed,
      time: formatTime(new Date()),
    };

    setMessages((prev) => [...prev, userMsg]);
    if (rawText === undefined) setInput('');
    setLoading(true);

    try {
      const res = await api.chatWithAssistant(trimmed);
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          text: res?.reply || 'No response received.',
          time: formatTime(new Date()),
        },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: `e-${Date.now()}`,
          role: 'assistant',
          text:
            err?.message ||
            'Unable to reach the assistant right now. Please try again in a moment.',
          time: formatTime(new Date()),
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    sendMessage();
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  if (drawerOpen) return null;

  const hasUserMessages = messages.some((m) => m.role === 'user');

  return (
    <div className="fixed bottom-5 right-5 z-40">
      <AnimatePresence mode="wait">
        {!open ? (
          <motion.button
            key="bot-trigger"
            type="button"
            initial={{ opacity: 0, scale: 0.85 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.85 }}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            transition={{ duration: 0.18 }}
            onClick={() => setOpen(true)}
            aria-label="Open LeadFinder Assistant"
            title="LeadFinder Assistant"
            className="group relative flex h-[52px] w-[52px] items-center justify-center rounded-full bg-white p-0.5 shadow-[0_10px_28px_-4px_rgba(139,30,63,0.42)] ring-2 ring-[#8B1E3F] transition hover:shadow-[0_14px_32px_-4px_rgba(139,30,63,0.58)] focus:outline-none focus:ring-2 focus:ring-[#F7B5C3] dark:ring-[#F7B5C3]/75"
          >
            <img
              src="/bot-avatar.png"
              alt="LeadFinder Assistant"
              className="h-full w-full rounded-full object-cover transition-transform duration-200 group-hover:scale-105"
            />
            <span className="absolute right-0 top-0 h-3 w-3 rounded-full border-2 border-white bg-[#10B981] dark:border-[#141318]" />
          </motion.button>
        ) : (
          <motion.div
            key="bot-panel"
            initial={{ opacity: 0, y: 18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 18, scale: 0.96 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="flex h-[480px] max-h-[calc(100vh-3rem)] w-[360px] max-w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-2xl border border-[#E5C8D3] bg-white shadow-[0_20px_50px_rgba(46,11,22,0.22)] dark:border-[#322d3d] dark:bg-[#1c1a22] dark:shadow-[0_22px_54px_rgba(0,0,0,0.65)]"
            role="dialog"
            aria-label="LeadFinder Assistant"
          >
            {/* Header */}
            <div
              className="flex items-center justify-between border-b border-white/10 px-4 py-3 text-white"
              style={{
                background: 'linear-gradient(135deg, #8B1E3F 0%, #5B1128 100%)',
              }}
            >
              <div className="flex items-center gap-2.5">
                <div className="relative shrink-0">
                  <img
                    src="/bot-avatar.png"
                    alt="LeadFinder Assistant"
                    className="h-9 w-9 rounded-full bg-white object-cover p-0.5 ring-1 ring-white/30"
                  />
                  <span
                    className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full border-2 border-[#731633] bg-[#34D399]"
                    title="Online"
                  />
                </div>
                <div>
                  <div className="flex items-center gap-1.5 text-sm font-bold leading-tight">
                    <span>LeadFinder Assistant</span>
                  </div>
                  <p className="text-[11px] text-[#F7B5C3]/90">
                    Live workspace insights &amp; outreach help
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Minimize assistant"
                  title="Minimize"
                  className="rounded-lg p-1.5 text-white/80 transition hover:bg-white/15 hover:text-white"
                >
                  <Minimize2 className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Close assistant"
                  title="Close"
                  className="rounded-lg p-1.5 text-white/80 transition hover:bg-white/15 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Message Thread */}
            <div
              ref={threadRef}
              className="flex-1 space-y-3 overflow-y-auto bg-[#FCF7F8] px-3.5 py-3.5 dark:bg-[#141318]"
            >
              {messages.map((msg) => {
                const isUser = msg.role === 'user';
                return (
                  <div
                    key={msg.id}
                    className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
                  >
                    <div className={`flex items-end gap-2 ${isUser ? 'justify-end' : 'justify-start'}`}>
                      {!isUser && (
                        <img
                          src="/bot-avatar.png"
                          alt="Assistant"
                          className="h-6 w-6 shrink-0 rounded-full bg-white object-cover ring-1 ring-[#E5C8D3] dark:ring-[#322d3d]"
                        />
                      )}
                      <div
                        className={[
                          'max-w-[82%] whitespace-pre-line rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed',
                          isUser
                            ? 'rounded-br-md bg-[#8B1E3F] text-white shadow-sm dark:bg-[#AD2B52]'
                            : 'rounded-bl-md border border-[#E5C8D3] bg-white text-[#221016] shadow-sm dark:border-[#322d3d] dark:bg-[#24212c] dark:text-[#f5f3f7]',
                        ].join(' ')}
                      >
                        {msg.text}
                      </div>
                    </div>
                    <span className="mt-1 px-1 text-[10px] text-[#8A6572] dark:text-[#948ca3]">
                      {msg.time}
                    </span>
                  </div>
                );
              })}

              {/* Quick Action Chips (Empty State) */}
              {!hasUserMessages && !loading && (
                <div className="pt-1">
                  <div className="mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-[#8A6572] dark:text-[#948ca3]">
                    Quick Actions
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {QUICK_PROMPTS.map((prompt) => (
                      <button
                        key={prompt}
                        type="button"
                        onClick={() => sendMessage(prompt)}
                        className="rounded-full border border-[#E5C8D3] bg-white px-3 py-1.5 text-[11px] font-semibold text-[#8B1E3F] shadow-xs transition hover:border-[#8B1E3F] hover:bg-[#FDF2F4] dark:border-[#322d3d] dark:bg-[#1c1a22] dark:text-[#F7B5C3] dark:hover:border-[#F7B5C3]/50 dark:hover:bg-[#24212c]"
                      >
                        {prompt}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Typing Indicator */}
              {loading && (
                <div className="flex items-start">
                  <div className="flex items-center gap-1 rounded-2xl rounded-bl-md border border-[#E5C8D3] bg-white px-3.5 py-2.5 dark:border-[#322d3d] dark:bg-[#24212c]">
                    <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#8B1E3F] [animation-delay:-0.2s] dark:bg-[#F7B5C3]" />
                    <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#8B1E3F] [animation-delay:-0.1s] dark:bg-[#F7B5C3]" />
                    <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#8B1E3F] dark:bg-[#F7B5C3]" />
                  </div>
                </div>
              )}
            </div>

            {/* Input Bar */}
            <form
              onSubmit={handleSubmit}
              className="flex items-center gap-2 border-t border-[#E5C8D3] bg-white px-3 py-2.5 dark:border-[#322d3d] dark:bg-[#1c1a22]"
            >
              <input
                ref={inputRef}
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Ask about your leads..."
                disabled={loading}
                aria-label="Message LeadFinder Assistant"
                className="h-9 flex-1 rounded-xl border border-[#E5C8D3] bg-[#FBF4F6] px-3 text-xs text-[#221016] placeholder-[#8A6572] outline-none transition focus:border-[#8B1E3F] focus:bg-white focus:ring-2 focus:ring-[#8B1E3F]/15 disabled:opacity-60 dark:border-[#322d3d] dark:bg-[#18161d] dark:text-[#f5f3f7] dark:placeholder-[#948ca3] dark:focus:border-[#F7B5C3] dark:focus:bg-[#24212c] dark:focus:ring-[#F7B5C3]/15"
              />
              <button
                type="submit"
                disabled={!input.trim() || loading}
                aria-label="Send message"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-white shadow-sm transition hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-45"
                style={{
                  background: 'linear-gradient(135deg, #AD2B52 0%, #731633 100%)',
                }}
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
