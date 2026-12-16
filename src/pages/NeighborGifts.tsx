import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Check, Clock, Gift, Search, X } from "lucide-react";
import { gifts } from "../lib/data/gifts";
import { planetLabel } from "../lib/data/meta";
import {
  accent,
  cn,
  fmt2,
  formatCountdown,
  mskCycleKey,
  msUntilMskHour,
  norm,
  useLocalStorageState,
  useNow,
  usePageTitle,
} from "../lib/utils";
import { PageHeader, ProgressBar } from "../components/ui";
import SmartImage from "../components/SmartImage";

const U = "https://petithub.ru/wp-content/uploads";
const RESET_HOUR = 8;
const PLANETS = ["all", "hexia", "taffe", "norvanya", "pashah", "npc"] as const;

const toneByPlanet: Record<string, string> = {
  hexia: "violet",
  taffe: "sky",
  norvanya: "teal",
  pashah: "amber",
  npc: "slate",
};

const sectionTone: Record<string, string> = {
  "Любит": "bg-[#ff77c2]/12 border-[#ff77c2]/35 text-[#ffa6d6]",
  "Нравится": "bg-[#3ddc97]/12 border-[#3ddc97]/35 text-[#8af0c4]",
  "Не нравится": "bg-[#ff6b81]/12 border-[#ff6b81]/35 text-[#ffa6b6]",
};

export default function NeighborGifts() {
  usePageTitle("Подарки для соседей");
  const [query, setQuery] = useState("");
  const [planet, setPlanet] = useState<(typeof PLANETS)[number]>("all");
  const now = useNow(1000);
  const cycle = mskCycleKey(RESET_HOUR, new Date(now));
  const [state, setState] = useLocalStorageState<{ cycle: string; done: Record<string, boolean> }>("ph2-gifts-daily", {
    cycle,
    done: {},
  });
  const done = state.cycle === cycle ? state.done : {};
  const resetLeft = msUntilMskHour(RESET_HOUR, new Date(now));
  const { h, m, s } = formatCountdown(resetLeft);

  const counts = useMemo(() => {
    const c: Record<string, number> = { all: gifts.length };
    for (const g of gifts) c[g.planet] = (c[g.planet] || 0) + 1;
    return c;
  }, []);

  const list = useMemo(() => {
    const q = norm(query);
    return gifts.filter((g) => {
      if (planet !== "all" && g.planet !== planet) return false;
      if (q && !norm(g.name).includes(q)) return false;
      return true;
    });
  }, [query, planet]);

  const toggle = (id: string) => {
    setState((prev) => {
      const base = prev.cycle === cycle ? prev.done : {};
      const next = { ...base };
      if (next[id]) delete next[id];
      else next[id] = true;
      return { cycle, done: next };
    });
  };

  const doneCount = gifts.filter((g) => done[g.checkId]).length;
  const pct = Math.round((doneCount / Math.max(1, gifts.length)) * 100);

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 sm:py-10">
      <PageHeader
        eyebrow="Соседи"
        title="Подарки для соседей"
        description="Что любит, что просто нравится и что не стоит дарить каждому соседу. Отмечайте, кому уже отправили подарок сегодня — трекер сбрасывается каждый день в 08:00 по МСК."
        icon={<img src={`${U}/2026/06/bazaar_headwear_gift_box_icon.webp`} alt="" className="h-full w-full object-contain" />}
      >
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative w-full lg:max-w-xs">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Поиск по имени соседа…" className="input pl-10 pr-9" aria-label="Поиск по соседям" />
            {query && (
              <button type="button" onClick={() => setQuery("")} className="absolute right-3 top-1/2 grid h-6 w-6 -translate-y-1/2 place-items-center rounded-full text-muted hover:bg-white/10 hover:text-fg" aria-label="Очистить">
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
          <div className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-1">
            {PLANETS.map((p) => (
              <button key={p} type="button" onClick={() => setPlanet(p)} className={cn("pill-tab shrink-0", planet === p && "active")}>
                {p === "all" ? "Все" : planetLabel(p)}
                <span className="ml-1.5 text-[11px] opacity-60">{counts[p] || 0}</span>
              </button>
            ))}
          </div>
        </div>
      </PageHeader>

      {/* progress */}
      <div className="card mb-6 flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="w-full max-w-xl">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <span className="text-sm font-bold">
              Сегодня подарено: <span className="text-primary">{doneCount}</span> / {gifts.length}
              <span className="ml-1.5 text-muted">({pct}%)</span>
            </span>
            {doneCount > 0 && (
              <button
                type="button"
                onClick={() => setState({ cycle, done: {} })}
                className="text-[12px] font-bold text-muted underline-offset-2 hover:text-fg hover:underline"
              >
                Сбросить отметки
              </button>
            )}
          </div>
          <ProgressBar value={doneCount} total={gifts.length} className="mt-2.5" tone={pct === 100 ? "mint" : "primary"} />
        </div>
        <div className="flex items-center gap-2 rounded-2xl border border-line bg-white/[0.03] px-4 py-2.5 text-[13px] font-semibold text-muted">
          <Clock className="h-4 w-4 text-accent" />
          До сброса (08:00 МСК):
          <span className="font-mono text-[14px] font-bold text-fg">
            {fmt2(h)}:{fmt2(m)}:{fmt2(s)}
          </span>
        </div>
      </div>

      {list.length === 0 ? (
        <div className="card p-10 text-center">
          <div className="text-4xl">🎁</div>
          <h3 className="mt-3 font-display text-lg font-bold">Никого не нашли</h3>
          <p className="mt-1.5 text-sm text-muted">Попробуйте изменить запрос или выбрать другую галактику.</p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {list.map((g) => {
            const a = accent(toneByPlanet[g.planet] || "slate");
            const isDone = !!done[g.checkId];
            return (
              <article key={g.slug} className={cn("card flex flex-col p-5 transition-opacity", isDone && "opacity-60")}>
                <div className="flex items-start gap-3.5">
                  <Link to={`/neighbors/${g.slug}`} className={cn("shrink-0 rounded-full border p-0.5", a.border, a.bg)}>
                    <SmartImage src={g.icon} alt={g.name} className="h-14 w-14 rounded-full" imgClassName="object-cover" />
                  </Link>
                  <div className="min-w-0 flex-1">
                    <Link to={`/neighbors/${g.slug}`} className={cn("font-display text-lg font-bold leading-tight transition-colors hover:text-primary", isDone && "line-through decoration-2")}>
                      {g.name}
                    </Link>
                    <div className={cn("mt-1 text-[12px] font-bold", a.text)}>{planetLabel(g.planet)}</div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => toggle(g.checkId)}
                  aria-pressed={isDone}
                  className={cn(
                    "mt-4 flex w-full items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-[13px] font-bold transition-all",
                    isDone
                      ? "border-[#3ddc97]/50 bg-[#3ddc97]/15 text-[#8af0c4]"
                      : "border-line bg-white/[0.03] text-muted hover:border-line-strong hover:text-fg"
                  )}
                >
                  <span className={cn("grid h-5 w-5 place-items-center rounded-full border-2 transition-colors", isDone ? "border-[#3ddc97] bg-[#3ddc97] text-[#06281d]" : "border-current opacity-60")}>
                    {isDone && <Check className="h-3 w-3" />}
                  </span>
                  {isDone ? "Подарок сегодня отправлен" : "Отметить: подарок отправлен"}
                </button>

                <div className="mt-4 space-y-3.5">
                  {g.sections.map((sec) => (
                    <div key={sec.label}>
                      <div className={cn("mb-2 inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-extrabold uppercase tracking-wider", sectionTone[sec.label] || "bg-white/5 border-line text-muted")}>
                        {sec.label}
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {sec.items.map((it) => (
                          <span
                            key={it.name}
                            title={it.desc || undefined}
                            className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-white/[0.03] py-1 pl-1 pr-2.5 text-[12px] font-semibold leading-tight"
                          >
                            {it.img ? (
                              <img src={it.img} alt="" className="h-6 w-6 shrink-0 rounded-lg object-cover" loading="lazy" />
                            ) : (
                              <Gift className="ml-1 h-3.5 w-3.5 shrink-0 text-muted" />
                            )}
                            {it.name}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
