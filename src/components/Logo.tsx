import { cn } from "../lib/utils";

/** Original orbit mark: a small planet crossed by a tilted ring. */
export function OrbitMark({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "relative grid h-9 w-9 shrink-0 place-items-center overflow-hidden rounded-[12px] bg-gradient-to-br from-azure via-primary to-iris text-white shadow-[0_8px_18px_-8px_color-mix(in_srgb,var(--primary)_80%,transparent)] ring-1 ring-white/20 ring-inset",
        className
      )}
      aria-hidden="true"
    >
      <svg viewBox="0 0 40 40" className="h-full w-full">
        <ellipse
          cx="20"
          cy="20"
          rx="16"
          ry="6.4"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeOpacity="0.9"
          transform="rotate(-28 20 20)"
        />
        <circle cx="20" cy="20" r="6.4" fill="currentColor" />
        <circle cx="32.4" cy="11.6" r="2.2" fill="currentColor" />
      </svg>
    </span>
  );
}

export function Brand({ className, captionClassName }: { className?: string; captionClassName?: string }) {
  return (
    <span className={cn("flex items-center gap-2.5", className)}>
      <OrbitMark />
      <span className="text-left leading-none">
        <span className="block font-display text-[16px] font-extrabold tracking-[-0.035em]">Планетарий</span>
        <span className={cn("mt-1 block text-[9.5px] font-bold uppercase tracking-[0.2em] text-muted", captionClassName)}>
          Petit Planet
        </span>
      </span>
    </span>
  );
}
