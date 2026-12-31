import { ArrowRight, Zap } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function CreditsCard({ creditsLeft, totalCredits, collapsed = false }) {
  const percentage = Math.max(0, Math.min(100, Math.round((creditsLeft / totalCredits) * 100)));

  if (collapsed) {
    return (
      <div className="group relative flex justify-center">
        <Link
          to="/settings"
          aria-label={`${creditsLeft} of ${totalCredits} monthly credits remaining`}
          className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-white/10 text-[#F7B5C3] shadow-inner transition hover:border-[#F7B5C3]/50 hover:bg-[#8B1E3F] hover:text-white"
        >
          <Zap className="h-4 w-4 fill-current" />
        </Link>

        {/* Crisp hover tooltip */}
        <div className="pointer-events-none absolute left-full top-1/2 z-50 ml-3 -translate-y-1/2 whitespace-nowrap rounded-lg border border-[#F0D5DC]/30 bg-[#2E0B16] px-2.5 py-1.5 text-[11px] font-semibold text-white opacity-0 shadow-lg transition-opacity duration-150 group-hover:opacity-100">
          <span className="tabular-nums text-[#F7B5C3]">{creditsLeft}</span> / {totalCredits} credits
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-white/10 bg-white/[0.07] p-3 text-white shadow-inner">
      <div className="mb-1 flex items-center justify-between text-[11px]">
        <span className="font-medium text-white/80">Monthly Credits</span>
        <span className="font-semibold tabular-nums text-[#F7B5C3]">{percentage}%</span>
      </div>

      <p className="mb-2 text-xs font-semibold tracking-tight tabular-nums text-white">
        {creditsLeft}{' '}
        <span className="font-normal text-white/60">/ {totalCredits} credits</span>
      </p>

      <div className="mb-2.5 h-1.5 w-full overflow-hidden rounded-full bg-white/15">
        <div
          className="h-full rounded-full bg-gradient-to-r from-[#F7B5C3] to-[#EC8EA3] transition-all duration-300"
          style={{ width: `${percentage}%` }}
        />
      </div>

      <Link
        to="/settings"
        className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-gradient-to-r from-[#9B2347] to-[#741633] px-3 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:-translate-y-[1px] hover:shadow-md active:translate-y-0"
      >
        <span>Upgrade Plan</span>
        <ArrowRight className="h-3.5 w-3.5" />
      </Link>
    </div>
  );
}
