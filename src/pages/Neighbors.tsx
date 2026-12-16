import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, Search, Sparkles, X } from "lucide-react";
import { neighbors } from "../lib/data/neighbors";
import { planetLabel } from "../lib/data/meta";
import { cn, norm, usePageTitle } from "../lib/utils";
import { PageHeader } from "../components/ui";
import SmartImage from "../components/SmartImage";

const U = "https://petithub.ru/wp-content/uploads";

const planetTones: Record<string, { ring: string; text: string; chip: string; glow: string }> = {
  hexia: { ring: "from-[#8b6cff] via-[#a78bfa] to-[#ff77c2]", text: "text-[#b7a6ff]", chip: "bg-[#8b6cff]/15 border-[#8b6cff]/35", glow: "bg-[#8b6cff]/25" },
  taffe: { ring: "from-[#4cb8ff] via-[#67e8f9] to-[#7f9dff]", text: "text-[#7fd6ff]", chip: "bg-[#4cb8ff]/15 border-[#4cb8ff]/35", glow: "bg-[#4cb8ff]/25" },
  norvanya: { ring: "from-[#2dd4bf] via-[#6ee7c7] to-[#a7f3d0]", text: "text-[#6ee7c8]", chip: "bg-[#2dd4bf]/15 border-[#2dd4bf]/35", glow: "bg-[#2dd4bf]/25" },
  pashah: { ring: "from-[#f5b942] via-[#fbbf24] to-[#fb923c]", text: "text-[#ffd27a]", chip: "bg-[#f5b942]/15 border-[#f5b942]/35", glow: "bg-[#f5b942]/25" },
  npc: { ring: "from-[#8fa0c7] via-[#cbd5e1] to-[#94a3b8]", text: "text-[#b7c3dd]", chip: "bg-[#8fa0c7]/15 border-[#8fa0c7]/35", glow: "bg-[#8fa0c7]/20" },
};
const tone = (p: string) => planetTones[p] || planetTones.npc;

const PLANETS = ["all", "hexia", "taffe", "norvanya", "pashah", "npc"] as const;

export default function Neighbors() {
  usePageTitle("Соседи");
  const [query, setQuery] = useState("");
  const [planet, setPlanet] = useState<(typeof PLANETS)[number]>("all");
  const [onlyNew, setOnlyNew] = useState(false);

  const counts = useMemo(() => {
    const c: Record<string, number> = { all: neighbors.length };
    for (const n of neighbors) c[n.planet] = (c[n.planet] || 0) + 1;
    return c;
  }, []);

  const list = useMemo(() => {
    const q = norm(query);
    return neighbors.filter((n) => {
      if (planet !== "all" && n.planet !== planet) return false;
      if (onlyNew && !n.isNew) return false;
      if (q && !norm(n.name).includes(q)) return false;
      return true;
    });
  }, [query, planet, onlyNew]);

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 sm:py-10">
      <PageHeader
        eyebrow="Персонажи"
        title="Все соседи Petit Planet"
        description="Полный список соседей по галактикам: Хэся, Тафис, Норвания, Пашах и жители-НПС. Открывайте профиль, чтобы узнать способности, историю и любимые подарки."
        icon={<img src={`${U}/2026/03/Isaki_Icon.webp`} alt="" className="h-full w-full rounded-xl object-cover" />}
      >
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative w-full lg:max-w-xs">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Найти соседа по имени…"
              className="input pl-10 pr-9"
              aria-label="Поиск соседей"
            />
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
            <button type="button" onClick={() => setOnlyNew((v) => !v)} className={cn("pill-tab inline-flex shrink-0 items-center gap-1.5", onlyNew && "active")}>
              <Sparkles className="h-3.5 w-3.5 text-accent" /> Новые
            </button>
          </div>
        </div>
      </PageHeader>

      {list.length === 0 ? (
        <div className="card p-10 text-center">
          <div className="text-4xl">👽</div>
          <h3 className="mt-3 font-display text-lg font-bold">Соседи не найдены</h3>
          <p className="mt-1.5 text-sm text-muted">Попробуйте изменить запрос или сбросить фильтры.</p>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setPlanet("all");
              setOnlyNew(false);
            }}
            className="btn btn-primary mt-5"
          >
            Сбросить фильтры
          </button>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {list.map((n) => {
            const t = tone(n.planet);
            return (
              <Link key={n.slug} to={`/neighbors/${n.slug}`} className="card card-hover group relative overflow-hidden p-5">
                <div className={cn("pointer-events-none absolute -right-10 -top-12 h-36 w-36 rounded-full blur-3xl transition-opacity duration-300 group-hover:opacity-100 opacity-60", t.glow)} />
                <div className="relative flex items-start justify-between gap-2">
                  <div className="flex flex-wrap gap-1.5">
                    <span className={cn("inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-bold", t.chip, t.text)}>
                      <span className="h-1.5 w-1.5 rounded-full bg-current" />
                      {planetLabel(n.planet)}
                    </span>
                    {n.isNew && (
                      <span className="inline-flex items-center gap-1 rounded-full border border-[#f5b942]/45 bg-[#f5b942]/15 px-2.5 py-1 text-[11px] font-bold text-[#ffd27a]">
                        <Sparkles className="h-3 w-3" /> Новый
                      </span>
                    )}
                    {n.isNpc && <span className="rounded-full border border-line bg-white/5 px-2.5 py-1 text-[11px] font-bold text-muted">NPC</span>}
                    {n.isLegendary && <span className="rounded-full border border-[#ff77c2]/45 bg-[#ff77c2]/15 px-2.5 py-1 text-[11px] font-bold text-[#ffa6d6]">Легендарный</span>}
                  </div>
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-line bg-white/5 text-muted transition-colors group-hover:border-primary/50 group-hover:text-fg">
                    <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                  </span>
                </div>

                <div className="relative mx-auto mt-3 w-fit">
                  <div className={cn("rounded-full bg-gradient-to-br p-[3px] shadow-lg shadow-black/25 transition-transform duration-300 group-hover:scale-[1.04]", t.ring)}>
                    <SmartImage
                      src={n.icon}
                      alt={n.name}
                      className="h-[108px] w-[108px] rounded-full border-[3px] border-bg"
                      imgClassName="object-cover"
                    />
                  </div>
                </div>

                <div className="relative mt-4 text-center">
                  <h3 className="font-display text-lg font-bold leading-tight transition-colors group-hover:text-primary">{n.name}</h3>
                  <p className="mt-1 text-[12.5px] font-semibold text-muted">{n.role || (n.isNpc ? "Житель галактики" : "Сосед по галактике")}</p>
                </div>

                <div className="relative mt-4 flex items-center justify-center gap-1.5 rounded-xl border border-line bg-white/[0.03] py-2 text-[12.5px] font-bold text-fg/90 transition-colors group-hover:border-line-strong group-hover:bg-white/[0.06]">
                  Открыть профиль
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
