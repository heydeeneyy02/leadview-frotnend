import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Minus, Plus, Target } from 'lucide-react';

const GOAL_STORAGE_KEY = 'leadfinder_daily_goal';

export default function OutreachGoalCard({ leads = [] }) {
  const navigate = useNavigate();

  const [goal, setGoal] = useState(() => {
    try {
      const saved = Number(localStorage.getItem(GOAL_STORAGE_KEY));
      return saved >= 1 ? saved : 15;
    } catch {
      return 15;
    }
  });

  const updateGoal = (delta) => {
    setGoal((prev) => {
      const next = Math.max(1, Math.min(200, prev + delta));
      try {
        localStorage.setItem(GOAL_STORAGE_KEY, String(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  };

  const { reachedCount, newCount, contactedCount, followUpCount, percent } = useMemo(() => {
    const newL = leads.filter((l) => l.status === 'New Lead').length;
    const contacted = leads.filter((l) => l.status === 'Contacted').length;
    const followUp = leads.filter((l) => l.status === 'Follow Up').length;
    const reached = contacted + followUp;
    const pct = Math.min(100, Math.round((reached / Math.max(1, goal)) * 100));

    return {
      reachedCount: reached,
      newCount: newL,
      contactedCount: contacted,
      followUpCount: followUp,
      percent: pct,
    };
  }, [leads, goal]);

  const radius = 44;
  const circumference = 2 * Math.PI * radius;
  const targetOffset = circumference - (percent / 100) * circumference;

  const pipelinePills = [
    {
      label: 'New Lead',
      count: newCount,
      cls: 'bg-[#FCE7EC] text-[#8B1E3F] border-[#F7B5C3] dark:bg-[#3A1422] dark:text-[#F7B5C3] dark:border-[#6E263D]',
    },
    {
      label: 'Contacted',
      count: contactedCount,
      cls: 'bg-[#EDE9FE] text-[#5B21B6] border-[#DDD6FE] dark:bg-[#251A3E] dark:text-[#C4B5FD] dark:border-[#433070]',
    },
    {
      label: 'Follow Up',
      count: followUpCount,
      cls: 'bg-[#FEF3C7] text-[#92400E] border-[#FDE68A] dark:bg-[#352410] dark:text-[#FCD34D] dark:border-[#63431B]',
    },
  ];

  return (
    <motion.section
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.42, delay: 0.26 }}
      aria-label="Daily Outreach Goal"
      className="flex h-full flex-col justify-between rounded-2xl border border-[#E5C8D3] bg-white p-5 shadow-[0_1px_2px_rgba(57,13,28,0.05),0_8px_24px_rgba(57,13,28,0.05)] dark:border-[#322d3d] dark:bg-[#1c1a22] dark:shadow-[0_4px_24px_rgba(0,0,0,0.35)]"
    >
      <div className="flex items-start justify-between gap-2">
        <div>
          <h3 className="text-base font-bold text-[#221016] dark:text-[#f5f3f7]">
            Today&apos;s Outreach Goal
          </h3>
          <p className="text-xs text-[#5D3F4B] dark:text-[#c4bed0]">
            Contacted &amp; Follow Up progress
          </p>
        </div>

        {/* Inline Goal Adjuster */}
        <div className="inline-flex items-center gap-1 rounded-xl border border-[#E5C8D3] bg-[#FBF4F6] p-1 dark:border-[#322d3d] dark:bg-[#141318]">
          <button
            type="button"
            onClick={() => updateGoal(-1)}
            aria-label="Decrease daily goal"
            className="flex h-6 w-6 items-center justify-center rounded-lg text-[#5D3F4B] transition hover:bg-white hover:text-[#8B1E3F] dark:text-[#c4bed0] dark:hover:bg-[#24212c] dark:hover:text-[#F7B5C3]"
          >
            <Minus className="h-3 w-3" />
          </button>
          <span className="min-w-[34px] text-center text-[11px] font-bold tabular-nums text-[#221016] dark:text-[#f5f3f7]">
            {goal}
          </span>
          <button
            type="button"
            onClick={() => updateGoal(1)}
            aria-label="Increase daily goal"
            className="flex h-6 w-6 items-center justify-center rounded-lg text-[#5D3F4B] transition hover:bg-white hover:text-[#8B1E3F] dark:text-[#c4bed0] dark:hover:bg-[#24212c] dark:hover:text-[#F7B5C3]"
          >
            <Plus className="h-3 w-3" />
          </button>
        </div>
      </div>

      {/* Animated SVG Progress Ring */}
      <div className="my-5 flex flex-col items-center justify-center">
        <div className="relative flex h-28 w-28 items-center justify-center">
          <svg className="h-28 w-28 -rotate-90" viewBox="0 0 104 104" aria-hidden="true">
            <circle
              cx="52"
              cy="52"
              r={radius}
              fill="none"
              stroke="#EAD0D9"
              strokeWidth="8"
              className="dark:opacity-25"
            />
            <motion.circle
              cx="52"
              cy="52"
              r={radius}
              fill="none"
              stroke="#9E2049"
              strokeWidth="8"
              strokeLinecap="round"
              strokeDasharray={circumference}
              initial={{ strokeDashoffset: circumference }}
              animate={{ strokeDashoffset: targetOffset }}
              transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            />
          </svg>
          <div className="absolute flex flex-col items-center text-center">
            <span className="text-2xl font-extrabold leading-none tabular-nums text-[#221016] dark:text-[#f5f3f7]">
              {reachedCount}
              <span className="text-sm font-semibold text-[#5D3F4B] dark:text-[#c4bed0]">
                /{goal}
              </span>
            </span>
            <span className="mt-1 inline-flex items-center gap-1 text-[10px] font-bold text-[#9E2049] dark:text-[#F7B5C3]">
              <Target className="h-2.5 w-2.5" />
              {percent}%
            </span>
          </div>
        </div>
      </div>

      {/* Clickable Pipeline Summary Pills */}
      <div className="grid grid-cols-3 gap-2">
        {pipelinePills.map((pill) => (
          <button
            key={pill.label}
            type="button"
            onClick={() => navigate(`/leads?status=${encodeURIComponent(pill.label)}`)}
            className={`flex flex-col items-center rounded-xl border px-2 py-2 text-center transition hover:-translate-y-0.5 ${pill.cls}`}
          >
            <span className="text-sm font-extrabold tabular-nums">{pill.count}</span>
            <span className="mt-0.5 truncate text-[10px] font-semibold">{pill.label}</span>
          </button>
        ))}
      </div>
    </motion.section>
  );
}
