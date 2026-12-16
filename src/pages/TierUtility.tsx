import { Link } from "react-router-dom";
import { ArrowLeft, Info } from "lucide-react";
import { neighborBySlug } from "../lib/data/neighbors";
import { tierUtility } from "../lib/data/tiers";
import { cn, usePageTitle } from "../lib/utils";
import { PageHeader } from "../components/ui";
import SmartImage from "../components/SmartImage";

const U = "https://petithub.ru/wp-content/uploads";

const tierStyle: Record<string, { box: string; badge: string; glow: string; label: string }> = {
  T0: { box: "border-[#ff77c2]/40", badge: "from-[#ff77c2] to-[#c94b97] text-[#2a0a1e]", glow: "bg-[#ff77c2]/20", label: "Мета" },
  T1: { box: "border-[#f5b942]/40", badge: "from-[#ffd27a] to-[#e0a02c] text-[#2c1d00]", glow: "bg-[#f5b942]/20", label: "Очень сильные" },
  T2: { box: "border-[#4cb8ff]/40", badge: "from-[#7fd6ff] to-[#2e90e0] text-[#042033]", glow: "bg-[#4cb8ff]/20", label: "Хорошие" },
  T3: { box: "border-[#8fa0c7]/40", badge: "from-[#b8c4dd] to-[#7c8cae] text-[#101830]", glow: "bg-[#8fa0c7]/20", label: "Ситуативные" },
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
                <span className="ml-auto rounded-full border border-line bg-white/5 px-3 py-1 text-[12px] font-bold text-muted">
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
                      className="group flex items-center gap-3.5 rounded-2xl border border-line bg-white/[0.03] p-3 transition-colors hover:border-line-strong hover:bg-white/[0.06]"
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

      <div className="mt-6 flex items-start gap-2.5 rounded-2xl border border-line bg-white/[0.03] p-4 text-[13px] leading-relaxed text-muted">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
        <p>Тир-лист отражает полезность способностей соседей в игровых активностях и может меняться с обновлениями игры.</p>
      </div>
    </div>
  );
}
