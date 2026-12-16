import { useMemo } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, CalendarDays, Gift, PartyPopper, Sparkles } from "lucide-react";
import { birthdays } from "../lib/data/birthdays";
import { planetLabel } from "../lib/data/meta";
import { cn, daysUntilBirthday, monthName, useNow, usePageTitle } from "../lib/utils";
import { PageHeader } from "../components/ui";
import SmartImage from "../components/SmartImage";

const U = "https://petithub.ru/wp-content/uploads";

export default function NeighborBirthday() {
  usePageTitle("Дни рождения соседей");
  const now = useNow(60_000);
  const today = new Date(now);
  const todayMonth = today.getMonth() + 1;

  const enriched = useMemo(
    () =>
      birthdays.map((b) => ({
        ...b,
        days: daysUntilBirthday(b.month, b.day, new Date(now)),
      })),
    [now]
  );

  const upcoming = useMemo(
    () => [...enriched].sort((a, b) => a.days - b.days).slice(0, 4),
    [enriched]
  );

  const byMonth = useMemo(() => {
    const groups: { month: number; items: typeof enriched }[] = [];
    for (let m = 1; m <= 12; m++) {
      const items = enriched.filter((b) => b.month === m).sort((a, b) => a.day - b.day);
      if (items.length) groups.push({ month: m, items });
    }
    return groups;
  }, [enriched]);

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 sm:py-10">
      <PageHeader
        eyebrow="Соседи"
        title="Календарь дней рождения соседей"
        description="Когда у кого праздник: не забудьте поздравить соседа и порадовать его подарком. Даты указаны по календарю планеты."
        icon={<img src={`${U}/2026/06/pink_windowview_calendar_icon.webp`} alt="" className="h-full w-full object-contain" />}
      />

      {/* upcoming */}
      <section className="mb-10">
        <h2 className="mb-4 flex items-center gap-2 font-display text-xl font-bold sm:text-2xl">
          <PartyPopper className="h-5 w-5 text-accent" /> Ближайшие дни рождения
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {upcoming.map((b) => (
            <Link key={b.slug} to={`/neighbors/${b.slug}`} className="card card-hover group relative overflow-hidden p-5">
              <div className="pointer-events-none absolute -right-8 -top-10 h-28 w-28 rounded-full bg-pink/20 blur-2xl" />
              <div className="relative flex items-center gap-3.5">
                <SmartImage src={b.icon} alt={b.name} className="h-14 w-14 shrink-0 rounded-full border-2 border-line" imgClassName="object-cover" />
                <div className="min-w-0">
                  <div className="truncate font-display text-base font-bold group-hover:text-primary">{b.name}</div>
                  <div className="text-[12px] font-semibold text-muted">{planetLabel(b.planet)}</div>
                </div>
              </div>
              <div className="relative mt-4 flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-[13px] font-bold">
                  <CalendarDays className="h-4 w-4 text-primary" /> {b.dateText}
                </span>
                <span
                  className={cn(
                    "rounded-full border px-2.5 py-1 text-[11.5px] font-bold",
                    b.days === 0
                      ? "border-[#3ddc97]/45 bg-[#3ddc97]/15 text-[#8af0c4]"
                      : b.days <= 7
                        ? "border-[#f5b942]/45 bg-[#f5b942]/15 text-[#ffd27a]"
                        : "border-line bg-white/5 text-muted"
                  )}
                >
                  {b.days === 0 ? "Сегодня! 🎉" : b.days === 1 ? "Завтра" : `через ${b.days} дн.`}
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* all by month */}
      <section>
        <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
          <h2 className="flex items-center gap-2 font-display text-xl font-bold sm:text-2xl">
            <Sparkles className="h-5 w-5 text-accent" /> Все дни рождения по месяцам
          </h2>
          <Link to="/neighbor-gifts" className="inline-flex items-center gap-1.5 text-sm font-bold text-primary hover:text-accent">
            <Gift className="h-4 w-4" /> Что подарить соседям <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {byMonth.map((g) => (
            <div key={g.month} className={cn("card p-5", g.month === todayMonth && "ring-1 ring-primary/45")}>
              <div className="mb-4 flex items-center justify-between">
                <h3 className="font-display text-lg font-bold">{monthName(g.month)}</h3>
                {g.month === todayMonth && (
                  <span className="rounded-full border border-primary/45 bg-primary/15 px-2.5 py-0.5 text-[11px] font-bold text-primary">
                    этот месяц
                  </span>
                )}
              </div>
              <ul className="space-y-2.5">
                {g.items.map((b) => (
                  <li key={b.slug}>
                    <Link
                      to={`/neighbors/${b.slug}`}
                      className={cn(
                        "group flex items-center gap-3 rounded-2xl border p-2.5 transition-colors hover:border-line-strong",
                        b.days === 0 ? "border-[#3ddc97]/45 bg-[#3ddc97]/10" : "border-line bg-white/[0.03]"
                      )}
                    >
                      <SmartImage src={b.icon} alt={b.name} className="h-11 w-11 shrink-0 rounded-full border border-line" imgClassName="object-cover" />
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-sm font-bold group-hover:text-primary">{b.name}</div>
                        <div className="text-[11.5px] font-semibold text-muted">{planetLabel(b.planet)}</div>
                      </div>
                      <div className="flex shrink-0 flex-col items-end">
                        <span className="font-display text-lg font-bold leading-none">{b.day}</span>
                        <span className="mt-0.5 text-[10.5px] font-bold uppercase tracking-wider text-muted">{monthName(b.month).slice(0, 3)}</span>
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
