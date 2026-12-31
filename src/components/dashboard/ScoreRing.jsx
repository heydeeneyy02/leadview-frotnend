import { getScoreTier } from '../../utils/scoring';

export default function ScoreRing({ score }) {
  const { color, trackColor, isHot } = getScoreTier(score);
  const radius = 17;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (Math.max(0, Math.min(100, score)) / 100) * circumference;

  return (
    <div className="inline-flex flex-col items-center justify-center">
      <div className="relative flex h-11 w-11 items-center justify-center">
        <svg className="h-11 w-11 -rotate-90" viewBox="0 0 44 44" aria-hidden="true">
          <circle
            cx="22"
            cy="22"
            r={radius}
            fill="none"
            stroke={trackColor}
            strokeWidth="3.5"
            className="dark:opacity-25"
          />
          <circle
            cx="22"
            cy="22"
            r={radius}
            fill="none"
            stroke={color}
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
          />
        </svg>
        <span className="absolute text-xs font-bold tabular-nums text-[#221016] dark:text-[#f5f3f7]">
          {score}
        </span>
      </div>

      {isHot && (
        <span className="-mt-1 rounded-full bg-[#8B1E3F] px-1.5 py-[1px] text-[9px] font-extrabold tracking-wider text-white shadow-xs dark:bg-[#A8284F]">
          HOT
        </span>
      )}
    </div>
  );
}
