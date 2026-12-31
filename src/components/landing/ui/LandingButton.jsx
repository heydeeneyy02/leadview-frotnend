import { Link } from 'react-router-dom';

const VARIANT_CLASSES = {
  primary: [
    'text-white font-semibold tracking-[0.01em]',
    'bg-[linear-gradient(135deg,#AD2450_0%,#7E1739_100%)]',
    'shadow-[var(--lf-shadow-cta)]',
    'hover:-translate-y-[1px] hover:brightness-110 active:translate-y-0 active:scale-[0.99]',
  ].join(' '),
  secondary: [
    'font-semibold border',
    'bg-[var(--lf-bg-card)] text-[var(--lf-plum-text)] border-[var(--lf-border-subtle)]',
    'hover:border-[var(--lf-burgundy-rose)] hover:bg-[var(--lf-bg-tint)] hover:text-[var(--lf-burgundy-rose)]',
    'dark:hover:border-[var(--lf-rose-dusty)] dark:hover:text-[var(--lf-rose-dusty)]',
  ].join(' '),
  ghost: [
    'font-semibold text-[var(--lf-plum-muted)]',
    'hover:bg-[var(--lf-bg-tint)] hover:text-[var(--lf-burgundy-rose)]',
    'dark:hover:text-[var(--lf-rose-dusty)]',
  ].join(' '),
  dark: [
    'font-semibold text-white',
    'bg-[#390D1C] hover:bg-[#4D1327]',
    'shadow-[var(--lf-shadow-card)] hover:-translate-y-[1px]',
  ].join(' '),
};

const SIZE_CLASSES = {
  sm: 'h-9 px-3.5 text-xs rounded-[10px] gap-1.5',
  md: 'h-11 px-5 text-sm rounded-[12px] gap-2',
  lg: 'h-12 px-6 text-sm rounded-[14px] gap-2.5',
};

export default function LandingButton({
  variant = 'primary',
  size = 'md',
  to,
  href,
  className = '',
  children,
  ...props
}) {
  const classes = [
    'inline-flex items-center justify-center whitespace-nowrap transition-all duration-150',
    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9E2049]/40',
    'disabled:pointer-events-none disabled:opacity-50',
    VARIANT_CLASSES[variant] || VARIANT_CLASSES.primary,
    SIZE_CLASSES[size] || SIZE_CLASSES.md,
    className,
  ].join(' ');

  if (to) {
    return (
      <Link to={to} className={classes} {...props}>
        {children}
      </Link>
    );
  }

  if (href) {
    return (
      <a href={href} className={classes} {...props}>
        {children}
      </a>
    );
  }

  return (
    <button type="button" className={classes} {...props}>
      {children}
    </button>
  );
}
