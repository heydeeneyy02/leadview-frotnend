const BADGE_VARIANTS = {
  blush:
    'bg-[#F9EDF1] text-[#9E2049] border-[#E9B9C9] dark:bg-[#2A1019] dark:text-[#E9B9C9] dark:border-[#4A1C2D]',
  burgundy:
    'bg-[#390D1C] text-[#F9EDF1] border-[#58162D]',
  outline:
    'bg-transparent text-[var(--lf-plum-muted)] border-[var(--lf-border-subtle)]',
  emerald:
    'bg-[#ECFDF5] text-[#047857] border-[#10B981]/30 dark:bg-[#0E261E] dark:text-[#34D399]',
};

export default function LandingBadge({
  variant = 'blush',
  className = '',
  children,
}) {
  return (
    <span
      className={[
        'inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold tracking-tight',
        BADGE_VARIANTS[variant] || BADGE_VARIANTS.blush,
        className,
      ].join(' ')}
    >
      {children}
    </span>
  );
}
