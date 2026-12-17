import type { ReactNode } from "react";
import { cn } from "../lib/utils";

export function ProgressBar({
  value,
  total,
  className,
  tone = "primary",
}: {
  value: number;
  total: number;
  className?: string;
  tone?: "primary" | "mint" | "amber";
}) {
  const pct = total > 0 ? Math.min(100, Math.round((value / total) * 100)) : 0;
  const tones: Record<string, string> = {
    primary: "tone-primary",
    mint: "tone-mint",
    amber: "tone-amber",
  };
  return (
    <div className={cn("h-1.5 w-full overflow-hidden rounded-full bg-fg/8", className)}>
      <div
        className={cn("tone-bar h-full rounded-full transition-[width] duration-500 ease-out", tones[tone])}
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}

export function PageHeader({
  eyebrow,
  title,
  description,
  icon,
  actions,
  children,
}: {
  eyebrow?: string;
  title: string;
  description?: ReactNode;
  icon?: ReactNode;
  actions?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <header className="relative mb-10 overflow-hidden pt-6 sm:pt-10">
      <div className="pointer-events-none absolute -right-24 -top-16 -z-10 h-72 w-72 rounded-full bg-primary/15 blur-[90px]" />
      <div className="pointer-events-none absolute -left-16 top-24 -z-10 h-56 w-56 rounded-full bg-iris/10 blur-[80px]" />
      <div className="relative flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div className="max-w-3xl">
          {eyebrow && (
            <div className="eyebrow mb-3">
              <span className="h-1.5 w-1.5 rounded-full bg-primary" />
              {eyebrow}
            </div>
          )}
          <div className="flex items-center gap-4">
            {icon && (
              <div className="grid h-14 w-14 shrink-0 place-items-center rounded-[18px] border border-line bg-surface p-2.5 shadow-[var(--shadow-card)]">
                {icon}
              </div>
            )}
            <h1 className="text-balance font-display text-3xl font-extrabold leading-[1.05] tracking-[-0.035em] sm:text-5xl">
              {title}
            </h1>
          </div>
          {description && (
            <p className="mt-4 max-w-2xl text-[15px] leading-relaxed text-muted sm:text-base">{description}</p>
          )}
        </div>
        {actions && <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>}
      </div>
      {children && <div className="relative mt-7">{children}</div>}
    </header>
  );
}

export function ErrorNote({ children }: { children: ReactNode }) {
  return (
    <div className="card p-8 text-center text-sm text-muted">{children}</div>
  );
}

export function Check({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M5 12.5l4.5 4.5L19 7.5" />
    </svg>
  );
}
