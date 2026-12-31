const CARD_VARIANTS = {
  default: [
    'bg-[var(--lf-bg-card)] border border-[var(--lf-border-subtle)]',
    'shadow-[var(--lf-shadow-card)]',
  ].join(' '),
  elevated: [
    'bg-[var(--lf-bg-card)] border border-[var(--lf-border-subtle)]',
    'shadow-[var(--lf-shadow-elevated)]',
  ].join(' '),
  blush: [
    'bg-[var(--lf-bg-tint)] border border-[var(--lf-border-subtle)]',
    'shadow-[var(--lf-shadow-card)]',
  ].join(' '),
  burgundy: [
    'text-white border border-white/15',
    'lf-bg-burgundy',
    'shadow-[var(--lf-shadow-elevated)]',
  ].join(' '),
  glass: [
    'bg-[var(--lf-bg-glass)] backdrop-blur-md border border-[var(--lf-border-subtle)]',
    'shadow-[var(--lf-shadow-float)]',
  ].join(' '),
};

export default function LandingCard({
  variant = 'default',
  interactive = false,
  className = '',
  children,
  ...props
}) {
  return (
    <div
      className={[
        'rounded-[20px] transition-all duration-200',
        CARD_VARIANTS[variant] || CARD_VARIANTS.default,
        interactive
          ? 'hover:-translate-y-0.5 hover:border-[var(--lf-border-strong)] hover:shadow-[var(--lf-shadow-elevated)]'
          : '',
        className,
      ].join(' ')}
      {...props}
    >
      {children}
    </div>
  );
}
