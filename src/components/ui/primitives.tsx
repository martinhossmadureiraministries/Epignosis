import { ArrowLeft } from 'lucide-react';
import type { ButtonHTMLAttributes, CSSProperties, ReactNode } from 'react';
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
    <Link to="/" className="inline-flex items-center gap-2.5 shrink-0 group" aria-label="Epignósis Koiné — Início">
      <img
        src="/brand/epignosis-mark-96.webp"
        width={size}
        height={size}
        alt=""
        className="rounded-[22%] ring-1 ring-gold/50 shadow-sm group-hover:ring-gold transition-shadow"
      />
      {withWordmark && (
        <span className="flex flex-col leading-none">
          <span
            className={`font-display font-bold tracking-tight ${
              darkText ? 'text-fg' : 'text-parchment'
            }`}
            style={{ fontSize: size >= 34 ? '1.25rem' : '1.05rem' }}
          >
            Epignósis Koiné
          </span>
          <span className="text-[10px] uppercase tracking-[0.16em] text-gold-light/85 mt-1 hidden sm:block">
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
      ? 'bg-burgundy dark:bg-gold'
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
      className={`h-2 w-full overflow-hidden rounded-full bg-black/10 dark:bg-white/10 ${className}`}
    >
      <div
        className={`h-full rounded-full transition-[width] duration-300 ${fill}`}
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}

export function PageHeader({
  eyebrow,
  title,
  subtitle,
  backTo,
  right,
}: {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  backTo?: string;
  right?: ReactNode;
}) {
  const navigate = useNavigate();
  return (
    <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-line">
      <div className="flex items-start gap-2 min-w-0">
        {backTo !== undefined && (
          <button
            type="button"
            onClick={() => (backTo ? navigate(backTo) : navigate(-1))}
            aria-label="Voltar"
            className="tap-target -ml-2 inline-flex items-center justify-center rounded-xl text-muted hover:text-fg hover:bg-black/5 dark:hover:bg-white/5 shrink-0"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
        )}
        <div className="min-w-0">
          {eyebrow && (
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-burgundy dark:text-gold">
              {eyebrow}
            </p>
          )}
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-fg leading-tight mt-0.5 [text-wrap:balance]">
            {title}
          </h1>
          {subtitle && <p className="text-sm text-muted mt-1 max-w-2xl">{subtitle}</p>}
        </div>
      </div>
      {right && <div className="flex items-center gap-2 shrink-0">{right}</div>}
    </div>
  );
}

export function Card({
  children,
  className = '',
  style,
}: {
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <section
      style={style}
      className={`rounded-2xl border border-line bg-card shadow-[0_1px_2px_rgba(38,23,14,0.04)] ${className}`}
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
      className={`tap-target inline-flex items-center justify-center gap-2 rounded-xl bg-burgundy px-5 text-sm font-semibold text-parchment shadow-sm hover:bg-burgundy-hover active:scale-[0.99] disabled:opacity-50 disabled:active:scale-100 dark:bg-gold dark:text-navy dark:hover:bg-gold-light transition-colors ${className}`}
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
      className={`tap-target inline-flex items-center justify-center gap-2 rounded-xl border border-line bg-card px-4 text-sm font-semibold text-fg hover:border-burgundy/50 dark:hover:border-gold/60 active:scale-[0.99] disabled:opacity-50 transition-colors ${className}`}
    >
      {children}
    </button>
  );
}

export function Pill({
  children,
  tone = 'neutral',
  className = '',
}: {
  children: ReactNode;
  tone?: 'neutral' | 'gold' | 'burgundy' | 'success' | 'danger';
  className?: string;
}) {
  const tones: Record<string, string> = {
    neutral: 'bg-black/5 text-muted dark:bg-white/10 dark:text-on-dark-muted',
    gold: 'bg-gold/20 text-gold-deep dark:bg-gold/20 dark:text-gold-light',
    burgundy: 'bg-burgundy-soft text-burgundy dark:bg-burgundy/50 dark:text-parchment',
    success: 'bg-success-soft text-success dark:bg-emerald-900/40 dark:text-emerald-200',
    danger: 'bg-danger-soft text-danger dark:bg-red-950/50 dark:text-red-200',
  };
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold whitespace-nowrap ${tones[tone]} ${className}`}
    >
      {children}
    </span>
  );
}
