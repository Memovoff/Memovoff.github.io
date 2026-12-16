import { Link } from "react-router-dom";
import { ArrowLeft, Crown, Medal, Star, Trophy } from "lucide-react";
import { neighborBySlug } from "../lib/data/neighbors";
import { tierPopular } from "../lib/data/tiers";
import { cn, usePageTitle } from "../lib/utils";
import { PageHeader } from "../components/ui";
import SmartImage from "../components/SmartImage";

const U = "https://petithub.ru/wp-content/uploads";
const medalTone = ["from-[#ffd76a] to-[#e2a43a]", "from-[#d7e1f5] to-[#9aa9c4]", "from-[#f0a878] to-[#c47645]"];

export default function TierPopular() {
  usePageTitle("Тир-лист по популярности");
  const list = [...tierPopular].sort((a, b) => b.votes - a.votes);
  const max = list[0]?.votes || 1;
  const top3 = list.slice(0, 3);
  const rest = list.slice(3);

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <Link to="/tier-lists" className="mb-5 inline-flex items-center gap-1.5 text-[13px] font-bold text-muted transition-colors hover:text-fg">
        <ArrowLeft className="h-4 w-4" /> Все тир-листы
      </Link>

      <PageHeader
        eyebrow="Тир-лист"
        title="Топ соседей по популярности"
        description="Рейтинг составлен по голосам игроков сообщества. Чем больше голосов — тем выше сосед в списке."
        icon={<img src={`${U}/2026/07/tier-list-popular-icon.webp`} alt="" className="h-full w-full object-contain" />}
      />

      {/* podium */}
      <section className="mb-8 grid items-end gap-4 sm:grid-cols-3">
        {[top3[1], top3[0], top3[2]].map((n, idx) => {
          if (!n) return null;
          const rank = idx === 0 ? 2 : idx === 1 ? 1 : 3;
          const nb = neighborBySlug.get(n.slug);
          return (
            <Link
              key={n.slug}
              to={`/neighbors/${n.slug}`}
              className={cn(
                "card card-hover group relative overflow-hidden p-5 text-center",
                rank === 1 ? "sm:order-2 sm:pb-9 ring-1 ring-[#ffd76a]/40" : rank === 2 ? "sm:order-1" : "sm:order-3"
              )}
            >
              <div className="pointer-events-none absolute -top-12 left-1/2 h-36 w-36 -translate-x-1/2 rounded-full bg-[#f5b942]/20 blur-3xl" />
              <div className="relative mx-auto mb-3 flex items-center justify-center gap-2">
                <span className={cn("grid h-9 w-9 place-items-center rounded-full bg-gradient-to-br font-display text-sm font-extrabold text-[#1a1430] shadow-lg", medalTone[rank - 1])}>
                  {rank}
                </span>
                {rank === 1 && <Crown className="h-5 w-5 text-[#ffd76a]" />}
                {rank === 2 && <Medal className="h-4 w-4 text-[#cbd8ee]" />}
                {rank === 3 && <Medal className="h-4 w-4 text-[#e6a274]" />}
              </div>
              <div className="relative mx-auto w-fit">
                <div className={cn("rounded-full bg-gradient-to-br p-[3px]", rank === 1 ? "from-[#ffd76a] to-[#e2a43a]" : rank === 2 ? "from-[#d7e1f5] to-[#9aa9c4]" : "from-[#f0a878] to-[#c47645]")}>
                  <SmartImage src={nb?.icon || n.icon} alt={n.name} className={cn("rounded-full border-[3px] border-bg", rank === 1 ? "h-24 w-24" : "h-20 w-20")} imgClassName="object-cover" />
                </div>
              </div>
              <h3 className={cn("relative mt-4 font-display font-bold group-hover:text-primary", rank === 1 ? "text-xl" : "text-lg")}>{n.name}</h3>
              <div className="relative mt-1 inline-flex items-center gap-1.5 rounded-full border border-[#f5b942]/35 bg-[#f5b942]/12 px-3 py-0.5 text-[12px] font-bold text-[#ffd27a]">
                <Star className="h-3 w-3" /> {n.votes} голосов
              </div>
            </Link>
          );
        })}
      </section>

      {/* rest list */}
      <section className="card divide-y divide-line p-2 sm:p-3">
        {rest.map((n, i) => {
          const rank = i + 4;
          const pct = Math.round((n.votes / max) * 100);
          const nb = neighborBySlug.get(n.slug);
          return (
            <Link key={n.slug} to={`/neighbors/${n.slug}`} className="group flex items-center gap-3.5 rounded-2xl px-2 py-3.5 transition-colors hover:bg-white/[0.04] sm:gap-4 sm:px-4">
              <span className="w-7 shrink-0 text-center font-display text-base font-bold text-muted">{rank}</span>
              <SmartImage src={nb?.icon || n.icon} alt={n.name} className="h-12 w-12 shrink-0 rounded-full border border-line" imgClassName="object-cover" />
              <div className="min-w-0 flex-1">
                <div className="flex items-baseline justify-between gap-3">
                  <div className="min-w-0">
                    <div className="truncate text-[15px] font-bold group-hover:text-primary">{n.name}</div>
                    {nb?.role && <div className="truncate text-[12px] font-semibold text-muted">{nb.role}</div>}
                  </div>
                  <div className="flex shrink-0 items-center gap-1.5 text-[13px] font-bold text-accent">
                    <Star className="h-3.5 w-3.5" /> {n.votes}
                  </div>
                </div>
                <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/8">
                  <div className="h-full rounded-full bg-gradient-to-r from-[#7f9dff] via-[#b69cff] to-[#ff9bd2] transition-[width] duration-700" style={{ width: `${pct}%` }} />
                </div>
              </div>
            </Link>
          );
        })}
        {rest.length === 0 && (
          <div className="flex items-center justify-center gap-2 p-8 text-sm text-muted">
            <Trophy className="h-4 w-4" /> Полный рейтинг — в топ-3 выше.
          </div>
        )}
      </section>
    </div>
  );
}
