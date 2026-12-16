import { useMemo } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Check, Heart, Minus, Plus, RotateCcw, Sparkles, Users } from "lucide-react";
import { checklist } from "../lib/data/daily";
import { neighbors } from "../lib/data/neighbors";
import { cn, useLocalStorageState, usePageTitle } from "../lib/utils";
import { PageHeader, ProgressBar } from "../components/ui";
import SmartImage from "../components/SmartImage";

const U = "https://petithub.ru/wp-content/uploads";
const MAX_TRUST = 8;

type CardState = { trust: number; fav?: boolean };
type ChecklistState = Record<string, CardState>;

export default function Checklist() {
  usePageTitle("Чек-лист соседей");
  const [state, setState] = useLocalStorageState<ChecklistState>("ph2-checklist", {});

  const neighborByName = useMemo(() => new Map(neighbors.map((n) => [n.name, n])), []);

  const totalTrust = checklist.reduce((sum, c) => sum + Math.min(MAX_TRUST, state[c.id]?.trust || 0), 0);
  const maxTrust = checklist.length * MAX_TRUST;
  const maxed = checklist.filter((c) => (state[c.id]?.trust || 0) >= MAX_TRUST).length;
  const favCount = checklist.filter((c) => state[c.id]?.fav).length;

  const update = (id: string, patch: Partial<CardState>) => {
    setState((prev) => {
      const cur = prev[id] || { trust: 0 };
      const next = { ...cur, ...patch };
      if (next.trust <= 0 && !next.fav) {
        const copy = { ...prev };
        delete copy[id];
        return copy;
      }
      return { ...prev, [id]: next };
    });
  };

  const resetAll = () => setState({});

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 sm:py-10">
      <PageHeader
        eyebrow="Инструмент"
        title="Чек-лист соседей"
        description="Отмечайте уровень доверия каждого соседа (до 8) и добавляйте любимчиков в избранное. Прогресс сохраняется в вашем браузере."
        icon={<img src={`${U}/2026/08/4c9b0a6a-121e-4c6f-a940-7fe08d286e01.webp`} alt="" className="h-full w-full object-contain" />}
      >
        <div className="grid gap-4 sm:grid-cols-[1fr_auto] sm:items-center">
          <div>
            <div className="flex flex-wrap items-baseline justify-between gap-2 text-[13px] font-bold">
              <span>
                Общий прогресс доверия: <span className="text-primary">{totalTrust}</span> / {maxTrust}
                <span className="ml-1.5 text-muted">({Math.round((totalTrust / maxTrust) * 100)}%)</span>
              </span>
              <span className="text-[12px] font-semibold text-muted">
                Максимум доверия: {maxed} из {checklist.length} · В избранном: {favCount}
              </span>
            </div>
            <ProgressBar value={totalTrust} total={maxTrust} tone={totalTrust === maxTrust ? "mint" : "primary"} className="mt-2.5" />
          </div>
          {(totalTrust > 0 || favCount > 0) && (
            <button type="button" onClick={resetAll} className="btn btn-sm justify-self-start sm:justify-self-end">
              <RotateCcw className="h-3.5 w-3.5" /> Сбросить всё
            </button>
          )}
        </div>
      </PageHeader>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {checklist.map((c) => {
          const cs = state[c.id] || { trust: 0 };
          const trust = Math.min(MAX_TRUST, cs.trust || 0);
          const nb = neighborByName.get(c.name);
          const pct = Math.round((trust / MAX_TRUST) * 100);
          const isMax = trust >= MAX_TRUST;
          return (
            <article
              key={c.id}
              className={cn(
                "card relative flex flex-col overflow-hidden transition-colors",
                isMax && "border-[#3ddc97]/45",
                cs.fav && "ring-1 ring-[#ff77c2]/45"
              )}
            >
              <button
                type="button"
                onClick={() => update(c.id, { fav: !cs.fav })}
                aria-pressed={!!cs.fav}
                aria-label={cs.fav ? `Убрать ${c.name} из избранного` : `Добавить ${c.name} в избранное`}
                title={cs.fav ? "Убрать из избранного" : "В избранное"}
                className={cn(
                  "absolute right-3 top-3 z-10 grid h-9 w-9 place-items-center rounded-full border backdrop-blur transition-all",
                  cs.fav
                    ? "border-[#ff77c2]/60 bg-[#ff77c2]/25 text-[#ff9bd2] shadow-lg shadow-[#ff77c2]/20"
                    : "border-line bg-bg/60 text-muted hover:border-[#ff77c2]/50 hover:text-[#ff9bd2]"
                )}
              >
                <Heart className={cn("h-4 w-4", cs.fav && "fill-current")} />
              </button>

              <div className="relative aspect-[4/3] w-full overflow-hidden bg-gradient-to-b from-primary/15 via-surface-2 to-surface">
                <SmartImage src={c.image} alt={c.name} className="h-full w-full" imgClassName="object-cover object-top transition-transform duration-500 hover:scale-[1.04]" />
                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#0b1026]/85 to-transparent" />
                <div className="absolute bottom-3 left-4 right-4 flex items-end justify-between gap-2">
                  <h2 className="font-display text-lg font-bold leading-tight text-white drop-shadow">{c.name}</h2>
                  {nb && <span className="shrink-0 rounded-full border border-white/20 bg-black/35 px-2 py-0.5 text-[10.5px] font-bold text-white/85 backdrop-blur">профиль →</span>}
                </div>
                {isMax && (
                  <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full border border-[#3ddc97]/50 bg-[#0d2c25]/85 px-2.5 py-1 text-[11px] font-bold text-[#8af0c4] backdrop-blur">
                    <Sparkles className="h-3 w-3" /> Макс. доверие
                  </span>
                )}
              </div>

              <div className="flex flex-1 flex-col p-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-extrabold uppercase tracking-[0.12em] text-muted">Доверие</span>
                  <span className={cn("font-display text-lg font-bold leading-none", isMax ? "text-[#8af0c4]" : "text-fg")}>
                    {trust}
                    <span className="text-[12px] font-semibold text-muted"> / {MAX_TRUST}</span>
                  </span>
                </div>

                {/* trust pips */}
                <div className="mt-2.5 flex items-center gap-1" role="group" aria-label={`Уровень доверия ${c.name}`}>
                  {Array.from({ length: MAX_TRUST }).map((_, i) => {
                    const filled = i < trust;
                    return (
                      <button
                        key={i}
                        type="button"
                        onClick={() => update(c.id, { trust: trust === i + 1 ? i : i + 1 })}
                        aria-label={`Установить доверие ${i + 1} из ${MAX_TRUST}`}
                        title={`${i + 1} / ${MAX_TRUST} · ${c.trust}`}
                        className={cn(
                          "h-6 flex-1 rounded-md border transition-all",
                          filled
                            ? isMax
                              ? "border-[#3ddc97]/70 bg-gradient-to-t from-[#2dd4bf] to-[#8af0c4]"
                              : "border-primary/60 bg-gradient-to-t from-[#5b7cff] to-[#9db4ff]"
                            : "border-line bg-white/[0.04] hover:border-line-strong hover:bg-white/[0.09]"
                        )}
                      />
                    );
                  })}
                </div>

                <div className="mt-3 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => update(c.id, { trust: Math.max(0, trust - 1) })}
                    disabled={trust <= 0}
                    className="btn btn-sm flex-1"
                    aria-label="Уменьшить доверие"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <div className="min-w-0 flex-1 text-center text-[11.5px] font-semibold text-muted">{pct}%</div>
                  <button
                    type="button"
                    onClick={() => update(c.id, { trust: Math.min(MAX_TRUST, trust + 1) })}
                    disabled={trust >= MAX_TRUST}
                    className="btn btn-sm flex-1"
                    aria-label="Увеличить доверие"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>

                {nb && (
                  <Link
                    to={`/neighbors/${nb.slug}`}
                    className="mt-3 inline-flex items-center justify-center gap-1.5 rounded-xl border border-line bg-white/[0.03] py-2 text-[12.5px] font-bold text-muted transition-colors hover:border-line-strong hover:text-primary"
                  >
                    Открыть профиль <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                )}
              </div>
            </article>
          );
        })}
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-white/[0.03] p-4 text-[13px] text-muted">
        <span className="inline-flex items-center gap-2">
          <Users className="h-4 w-4 text-primary" /> Отмечайте доверие по мере общения с соседями — данные хранятся только в вашем браузере.
        </span>
        <Link to="/neighbor-gifts" className="inline-flex items-center gap-1.5 font-bold text-primary hover:text-accent">
          Что подарить соседям <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
}
