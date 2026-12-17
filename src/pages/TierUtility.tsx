import { Link } from "react-router-dom";
import { ArrowLeft, Info } from "lucide-react";
import { neighborBySlug } from "../lib/data/neighbors";
import { tierUtility } from "../lib/data/tiers";
import { cn, usePageTitle } from "../lib/utils";
import { PageHeader } from "../components/ui";
import SmartImage from "../components/SmartImage";

const U = "/media";

const tierStyle: Record<string, { box: string; badge: string; glow: string; label: string }> = {
  T0: { box: "border-pink/40", badge: "from-pink to-pink text-bg", glow: "bg-pink/20", label: "Мета" },
  T1: { box: "border-amber/40", badge: "from-amber to-amber text-bg", glow: "bg-amber/20", label: "Очень сильные" },
  T2: { box: "border-sky/40", badge: "from-sky to-primary text-bg", glow: "bg-sky/20", label: "Хорошие" },
  T3: { box: "border-slate/40", badge: "from-slate to-slate text-bg", glow: "bg-slate/20", label: "Ситуативные" },
};

export default function TierUtility() {
  usePageTitle("Тир-лист по полезности");
  const groups = [...tierUtility].sort((a, b) => a.tier.localeCompare(b.tier));

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <Link to="/tier-lists" className="mb-5 inline-flex items-center gap-1.5 text-[13px] font-bold text-muted transition-colors hover:text-fg">
        <ArrowLeft className="h-4 w-4" /> Все тир-листы
      </Link>

      <PageHeader
        eyebrow="Тир-лист"
        title="Топ соседей по полезности"
        description="Распределение соседей по тирам: от T0 — максимально полезных персонажей, до T3 — тех, кого стоит брать под конкретную задачу."
        icon={<img src={`${U}/2026/10/star_anchor_icon.webp`} alt="" className="h-full w-full object-contain" />}
      />

      <div className="space-y-5">
        {groups.map((g) => {
          const st = tierStyle[g.tier] || tierStyle.T3;
          return (
            <section key={g.tier} className={cn("card relative overflow-hidden p-5 sm:p-6", st.box)}>
              <div className={cn("pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full blur-3xl", st.glow)} />
              <div className="relative mb-5 flex flex-wrap items-center gap-3">
                <span className={cn("inline-flex items-center rounded-2xl bg-gradient-to-br px-4 py-1.5 font-display text-lg font-extrabold shadow-lg", st.badge)}>
                  {g.tier}
                </span>
                <span className="text-sm font-bold text-fg">{st.label}</span>
                <span className="ml-auto rounded-full border border-line bg-fg/5 px-3 py-1 text-[12px] font-bold text-muted">
                  {g.items.length} соседей
                </span>
              </div>

              <div className="relative grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {g.items.map((it) => {
                  const nb = neighborBySlug.get(it.slug);
                  return (
                    <Link
                      key={it.slug}
                      to={`/neighbors/${it.slug}`}
                      className="group flex items-center gap-3.5 rounded-2xl border border-line bg-surface-3 p-3 transition-colors hover:border-line-strong hover:bg-surface-2"
                    >
                      <SmartImage src={nb?.icon || it.icon} alt={it.name} className="h-14 w-14 shrink-0 rounded-full border-2 border-line" imgClassName="object-cover" />
                      <div className="min-w-0">
                        <div className="truncate font-display text-base font-bold leading-tight group-hover:text-primary">{it.name}</div>
                        <div className="mt-1 truncate text-[12px] font-semibold text-muted">{nb?.role || "Сосед по галактике"}</div>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>

      <div className="mt-6 flex items-start gap-2.5 rounded-2xl border border-line bg-surface-3 p-4 text-[13px] leading-relaxed text-muted">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
        <p>Тир-лист отражает полезность способностей соседей в игровых активностях и может меняться с обновлениями игры.</p>
      </div>
    </div>
  );
}
