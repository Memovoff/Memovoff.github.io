import type { ReactNode } from "react";
import { cn } from "../lib/utils";

export function ProgressBar({ value, total, className, tone = "primary" }: { value: number; total: number; className?: string; tone?: "primary" | "mint" | "amber" }) {
  const pct = total > 0 ? Math.min(100, Math.round((value / total) * 100)) : 0;
  const tones: Record<string, string> = {
    primary: "from-[#7f9dff] to-[#5b7cff]",
    mint: "from-[#6ee7c8] to-[#2dd4bf]",
    amber: "from-[#ffd27a] to-[#f5a623]",
  };
  return (
    <div className={cn("h-2 w-full overflow-hidden rounded-full bg-white/8", className)}>
      <div
        className={cn("h-full rounded-full bg-gradient-to-r transition-[width] duration-500 ease-out", tones[tone])}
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
    <header className="relative mb-8 overflow-hidden rounded-[28px] border border-line bg-surface p-6 shadow-[var(--shadow-card)] backdrop-blur-xl sm:p-9">
      <div className="pointer-events-none absolute -right-20 -top-24 h-64 w-64 rounded-full bg-primary/25 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-28 left-1/3 h-56 w-56 rounded-full bg-pink/10 blur-3xl" />
      <div className="relative flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
        <div className="max-w-3xl">
          {eyebrow && (
            <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-line bg-white/5 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-muted">
              {eyebrow}
            </div>
          )}
          <div className="flex items-center gap-4">
            {icon && (
              <div className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl border border-line bg-white/5 p-2 shadow-inner">
                {icon}
              </div>
            )}
            <h1 className="text-balance font-display text-2xl font-bold leading-tight sm:text-4xl">{title}</h1>
          </div>
          {description && <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted sm:text-[15px]">{description}</p>}
        </div>
        {actions && <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>}
      </div>
      {children && <div className="relative mt-6">{children}</div>}
    </header>
  );
}

export function ErrorNote({ children }: { children: ReactNode }) {
  return <div className="rounded-2xl border border-line bg-surface p-6 text-center text-sm text-muted">{children}</div>;
}

export function Check({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M5 12.5l4.5 4.5L19 7.5" />
    </svg>
  );
}
