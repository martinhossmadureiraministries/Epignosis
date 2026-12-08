import { ArrowLeft, Info, X, type LucideIcon } from 'lucide-react';
import {
  useEffect,
  useId,
  type ButtonHTMLAttributes,
  type CSSProperties,
  type ReactNode,
} from 'react';
import { createPortal } from 'react-dom';
import { Link, useNavigate } from 'react-router';

export function BrandMark({
  size = 36,
  withWordmark = true,
  darkText = false,
}: {
  size?: number;
  withWordmark?: boolean;
  darkText?: boolean;
}) {
  return (
    <Link
      to="/"
      className="inline-flex items-center gap-2.5 shrink-0 group rounded-lg"
      aria-label="Epignósis Koiné — Início"
    >
      <span className="relative shrink-0">
        <img
          src="/brand/epignosis-mark-96.webp"
          width={size}
          height={size}
          alt=""
          className="rounded-[24%] ring-1 ring-gold/60 shadow-[0_2px_8px_rgba(0,0,0,0.25)] group-hover:ring-gold-light transition-shadow"
        />
      </span>
      {withWordmark && (
        <span className="flex flex-col leading-none min-w-0">
          <span
            className={`font-display font-bold tracking-tight truncate ${
              darkText ? 'text-fg' : 'text-parchment'
            }`}
            style={{ fontSize: size >= 34 ? '1.22rem' : '1.05rem' }}
          >
            Epignósis Koiné
          </span>
          <span className="text-[9px] uppercase tracking-[0.18em] text-gold-light/85 mt-1 hidden lg:block">
            Exegese · Filologia · Manuscritos
          </span>
        </span>
      )}
    </Link>
  );
}

export function ProgressBar({
  value,
  max = 100,
  tone = 'gold',
  className = '',
  label,
}: {
  value: number;
  max?: number;
  tone?: 'gold' | 'burgundy' | 'success';
  className?: string;
  label?: string;
}) {
  const pct = max > 0 ? Math.max(0, Math.min(100, (value / max) * 100)) : 0;
  const fill =
    tone === 'burgundy'
      ? 'bg-gradient-to-r from-burgundy to-[#7A2433] dark:from-[#B9842B] dark:to-gold-light'
      : tone === 'success'
        ? 'bg-success dark:bg-emerald-400'
        : 'bg-gradient-to-r from-[#B9842B] via-gold to-gold-light';
  return (
    <div
      role="progressbar"
      aria-valuenow={Math.round(pct)}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={label}
      className={`h-2 w-full overflow-hidden rounded-full bg-black/[0.08] dark:bg-white/10 ${className}`}
    >
      <div
        className={`h-full rounded-full transition-[width] duration-500 ease-out ${fill}`}
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}

export function ProgressRing({
  value,
  max = 100,
  size = 56,
  stroke = 5,
  tone = 'gold',
  className = '',
  label,
  children,
}: {
  value: number;
  max?: number;
  size?: number;
  stroke?: number;
  tone?: 'gold' | 'burgundy' | 'success' | 'onDark';
  className?: string;
  label?: string;
  children?: ReactNode;
}) {
  const pct = max > 0 ? Math.max(0, Math.min(100, (value / max) * 100)) : 0;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const offset = c - (pct / 100) * c;
  const strokeCls =
    tone === 'success'
      ? 'stroke-success dark:stroke-emerald-400'
      : tone === 'burgundy'
        ? 'stroke-burgundy dark:stroke-gold'
        : tone === 'onDark'
          ? 'stroke-gold-light'
          : 'stroke-[#C99434] dark:stroke-gold';
  return (
    <div
      role="img"
      aria-label={label ?? `${Math.round(pct)}%`}
      className={`relative inline-flex items-center justify-center shrink-0 ${className}`}
      style={{ width: size, height: size }}
    >
      <svg width={size} height={size} className="-rotate-90" aria-hidden="true">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          strokeWidth={stroke}
          className={tone === 'onDark' ? 'stroke-white/15' : 'stroke-black/[0.08] dark:stroke-white/10'}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={offset}
          className={`transition-[stroke-dashoffset] duration-700 ease-out ${strokeCls}`}
        />
      </svg>
      <span className="absolute inset-0 inline-flex items-center justify-center">{children}</span>
    </div>
  );
}

export function PageHeader({
  eyebrow,
  title,
  subtitle,
  backTo,
  right,
  compact = false,
}: {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  backTo?: string;
  right?: ReactNode;
  compact?: boolean;
}) {
  const navigate = useNavigate();
  return (
    <div
      className={`flex flex-wrap items-start justify-between gap-3 ${
        compact ? 'pb-2.5 sm:pb-3' : 'pb-4 sm:pb-5'
      } border-b border-line/80`}
    >
      <div className="flex items-start gap-1.5 sm:gap-2 min-w-0 flex-1">
        {backTo !== undefined && (
          <button
            type="button"
            onClick={() => (backTo ? navigate(backTo) : navigate(-1))}
            aria-label="Voltar"
            className="tap-target -ml-2.5 -mt-0.5 inline-flex items-center justify-center rounded-xl text-muted hover:text-fg hover:bg-black/5 dark:hover:bg-white/5 shrink-0 transition-colors"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
        )}
        <div className="min-w-0 flex-1">
          {eyebrow && (
            <p className="text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.14em] text-burgundy dark:text-gold truncate">
              {eyebrow}
            </p>
          )}
          <h1
            className={`font-display font-bold text-fg leading-[1.12] mt-0.5 [text-wrap:balance] ${
              compact ? 'text-2xl sm:text-3xl' : 'text-[1.85rem] sm:text-4xl'
            }`}
          >
            {title}
          </h1>
          {subtitle && (
            <p className={`text-[13px] sm:text-sm text-muted mt-1 max-w-2xl leading-relaxed ${compact ? 'hidden sm:block' : ''}`}>
              {subtitle}
            </p>
          )}
        </div>
      </div>
      {right && <div className={`flex items-center gap-2 shrink-0 max-w-full ${compact ? 'w-full sm:w-auto [&>div]:w-full sm:[&>div]:w-auto' : ''}`}>{right}</div>}
    </div>
  );
}

export function Card({
  children,
  className = '',
  style,
  interactive = false,
  id,
  'data-testid': testId,
}: {
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
  interactive?: boolean;
  id?: string;
  'data-testid'?: string;
}) {
  return (
    <section
      id={id}
      data-testid={testId}
      style={style}
      className={`rounded-2xl border border-line/90 bg-card shadow-card ${
        interactive
          ? 'transition-[border-color,box-shadow,transform] duration-200 hover:border-line-strong hover:shadow-pop'
          : ''
      } ${className}`}
    >
      {children}
    </section>
  );
}

export function PrimaryButton({
  children,
  className = '',
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      {...rest}
      className={`tap-target inline-flex items-center justify-center gap-2 rounded-xl bg-burgundy px-5 text-sm font-semibold text-parchment shadow-[0_2px_8px_-2px_rgba(74,13,24,0.45),inset_0_1px_0_rgba(255,255,255,0.12)] hover:bg-burgundy-hover active:scale-[0.985] active:translate-y-px disabled:opacity-45 disabled:active:scale-100 disabled:shadow-none dark:bg-gold dark:text-navy dark:hover:bg-gold-light dark:shadow-[0_2px_10px_-2px_rgba(212,165,72,0.35)] transition-[background-color,transform,box-shadow] ${className}`}
    >
      {children}
    </button>
  );
}

export function SecondaryButton({
  children,
  className = '',
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      {...rest}
      className={`tap-target inline-flex items-center justify-center gap-2 rounded-xl border border-line bg-card px-4 text-sm font-semibold text-fg shadow-[0_1px_2px_rgba(35,22,16,0.03)] hover:border-burgundy/45 hover:bg-elevated dark:hover:border-gold/55 active:scale-[0.985] disabled:opacity-45 disabled:active:scale-100 transition-[background-color,border-color,transform] ${className}`}
    >
      {children}
    </button>
  );
}

export function GhostButton({
  children,
  className = '',
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      {...rest}
      className={`inline-flex min-h-10 items-center justify-center gap-1.5 rounded-xl px-3 text-xs font-semibold text-muted hover:bg-black/[0.05] hover:text-fg dark:hover:bg-white/[0.07] active:scale-[0.98] disabled:opacity-40 transition-colors ${className}`}
    >
      {children}
    </button>
  );
}

export function IconButton({
  label,
  children,
  active = false,
  onDark = false,
  className = '',
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  label: string;
  active?: boolean;
  onDark?: boolean;
}) {
  const base = onDark
    ? active
      ? 'border-gold/70 bg-gold/20 text-gold-light'
      : 'border-white/15 bg-white/[0.06] text-parchment/85 hover:bg-white/[0.12] hover:text-parchment'
    : active
      ? 'border-burgundy/45 bg-burgundy-soft text-burgundy dark:border-gold/55 dark:bg-gold/15 dark:text-gold-light'
      : 'border-line bg-card text-muted hover:text-fg hover:border-line-strong';
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      {...rest}
      className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border transition-colors active:scale-95 disabled:opacity-40 ${base} ${className}`}
    >
      {children}
    </button>
  );
}

export function Pill({
  children,
  tone = 'neutral',
  className = '',
  onDark = false,
}: {
  children: ReactNode;
  tone?: 'neutral' | 'gold' | 'burgundy' | 'success' | 'danger';
  className?: string;
  onDark?: boolean;
}) {
  const darkTones: Record<string, string> = {
    neutral: 'bg-white/10 text-parchment/90 border-white/15',
    gold: 'bg-gold/20 text-gold-light border-gold/35',
    burgundy: 'bg-[#4A0D18]/70 text-parchment border-gold/25',
    success: 'bg-emerald-400/15 text-emerald-200 border-emerald-300/30',
    danger: 'bg-red-400/15 text-red-200 border-red-300/30',
  };
  const tones: Record<string, string> = {
    neutral: 'bg-black/[0.045] text-muted border-transparent dark:bg-white/10 dark:text-on-dark-muted',
    gold: 'bg-gold/[0.16] text-gold-deep border-gold/25 dark:bg-gold/20 dark:text-gold-light',
    burgundy: 'bg-burgundy-soft text-burgundy border-burgundy/10 dark:bg-burgundy/50 dark:text-parchment',
    success: 'bg-success-soft text-success border-success/15 dark:bg-emerald-900/40 dark:text-emerald-200',
    danger: 'bg-danger-soft text-danger border-danger/15 dark:bg-red-950/50 dark:text-red-200',
  };
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold leading-5 whitespace-nowrap ${
        onDark ? darkTones[tone] : tones[tone]
      } ${className}`}
    >
      {children}
    </span>
  );
}

export interface SegmentOption<T extends string> {
  value: T;
  label: ReactNode;
  icon?: LucideIcon;
  disabled?: boolean;
}

export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  ariaLabel,
  size = 'md',
  className = '',
  scrollable = false,
}: {
  options: ReadonlyArray<SegmentOption<T>>;
  value: T;
  onChange: (value: T) => void;
  ariaLabel: string;
  size?: 'sm' | 'md';
  className?: string;
  scrollable?: boolean;
}) {
  return (
    <div
      role="group"
      aria-label={ariaLabel}
      className={`inline-flex max-w-full items-center gap-0.5 rounded-xl border border-line bg-card-alt/35 p-1 ${
        scrollable ? 'overflow-x-auto no-scrollbar' : ''
      } ${className}`}
    >
      {options.map((opt) => {
        const active = opt.value === value;
        const Icon = opt.icon;
        return (
          <button
            key={opt.value}
            type="button"
            aria-pressed={active}
            disabled={opt.disabled}
            onClick={() => onChange(opt.value)}
            className={`inline-flex items-center justify-center gap-1.5 rounded-[10px] font-semibold whitespace-nowrap transition-[background-color,color,box-shadow] disabled:opacity-40 ${
              size === 'sm' ? 'min-h-8 px-2.5 text-[11px]' : 'min-h-9 sm:min-h-10 px-3 text-xs'
            } ${
              active
                ? 'bg-burgundy text-parchment shadow-sm dark:bg-gold dark:text-navy'
                : 'text-muted hover:text-fg hover:bg-black/[0.04] dark:hover:bg-white/[0.06]'
            }`}
          >
            {Icon && <Icon className="h-3.5 w-3.5 shrink-0" />}
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}

export function Callout({
  title,
  children,
  tone = 'gold',
  icon: Icon = Info,
  className = '',
}: {
  title?: string;
  children: ReactNode;
  tone?: 'gold' | 'burgundy' | 'success' | 'info';
  icon?: LucideIcon;
  className?: string;
}) {
  const tones: Record<string, string> = {
    gold: 'border-gold/40 bg-gold/[0.09] text-fg',
    burgundy: 'border-burgundy/25 bg-burgundy-soft/50 text-fg dark:border-gold/25 dark:bg-burgundy/20',
    success: 'border-success/30 bg-success-soft/70 text-fg dark:border-emerald-400/25 dark:bg-emerald-900/25',
    info: 'border-line bg-card-alt/35 text-fg',
  };
  return (
    <div className={`rounded-xl border px-3.5 py-3 text-xs leading-relaxed flex items-start gap-2.5 ${tones[tone]} ${className}`}>
      <Icon className="h-4 w-4 mt-0.5 shrink-0 text-burgundy dark:text-gold" />
      <div className="min-w-0 flex-1">
        {title && <p className="font-bold text-fg mb-0.5">{title}</p>}
        <div className="text-fg/85">{children}</div>
      </div>
    </div>
  );
}

/**
 * Bottom-sheet no telemóvel / diálogo centrado em sm+, em portal para escapar de stacking contexts.
 * Suporta Escape, clique no backdrop, bloqueio de scroll do body e safe-area inferior Android.
 */
export function Sheet({
  open,
  onClose,
  title,
  subtitle,
  children,
  footer,
  wide = false,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: ReactNode;
  footer?: ReactNode;
  wide?: boolean;
}) {
  const titleId = useId();
  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  if (!open || typeof document === 'undefined') return null;

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4">
      <button
        type="button"
        aria-label="Fechar painel"
        onClick={onClose}
        className="absolute inset-0 bg-[#12070B]/55 dark:bg-black/65 backdrop-blur-[3px] animate-fade-in"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className={`relative w-full ${wide ? 'sm:max-w-3xl' : 'sm:max-w-lg'} max-h-[88dvh] sm:max-h-[85dvh] flex flex-col rounded-t-3xl sm:rounded-3xl border border-line bg-card shadow-pop overflow-hidden animate-sheet-up sm:animate-pop-in`}
      >
        <div className="mx-auto mt-2.5 h-1 w-10 rounded-full bg-line-strong sm:hidden shrink-0" aria-hidden="true" />
        <header className="flex items-start justify-between gap-3 px-5 pt-3.5 pb-3 border-b border-line/80 shrink-0">
          <div className="min-w-0">
            <h2 id={titleId} className="font-display text-2xl font-bold text-fg leading-tight">
              {title}
            </h2>
            {subtitle && <p className="text-xs text-muted mt-0.5">{subtitle}</p>}
          </div>
          <IconButton label="Fechar" onClick={onClose} className="-mr-1.5 -mt-0.5">
            <X className="h-4.5 w-4.5" />
          </IconButton>
        </header>
        <div className="flex-1 overflow-y-auto thin-scrollbar px-5 py-4">{children}</div>
        {footer && (
          <footer className="border-t border-line bg-card-alt/25 px-5 py-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] shrink-0">
            {footer}
          </footer>
        )}
        {!footer && <div className="pb-[env(safe-area-inset-bottom)] shrink-0" />}
      </div>
    </div>,
    document.body,
  );
}
