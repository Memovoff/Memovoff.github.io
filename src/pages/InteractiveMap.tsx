import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Check, ChevronRight, Compass, Eye, EyeOff, MapPin, Sparkles, Star, X } from "lucide-react";
import { mapData } from "../lib/data/map";
import { neighbors } from "../lib/data/neighbors";
import type { MapIsland, MapItem, MapZone } from "../lib/types";
import { cn, useLocalStorageState, usePageTitle, plural } from "../lib/utils";
import { PageHeader, ProgressBar } from "../components/ui";

type FoundMap = Record<string, boolean>;

function zoneItems(zone: MapZone): { island: MapIsland; key: string; item: MapItem }[] {
  const out: { island: MapIsland; key: string; item: MapItem }[] = [];
  for (const island of zone.islands || []) {
    for (const [ck, items] of Object.entries(island.collections || {})) {
      if (!Array.isArray(items)) continue;
      for (const item of items) {
        out.push({ island, key: `${zone.id}:${island.id}:${ck}:${item.id}`, item });
      }
    }
  }
  return out;
}

function IslandPanel({
  zone,
  island,
  found,
  onToggle,
  onClose,
}: {
  zone: MapZone;
  island: MapIsland;
  found: FoundMap;
  onToggle: (key: string) => void;
  onClose: () => void;
}) {
  const [showSolution, setShowSolution] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);
  const [puzzleFailed, setPuzzleFailed] = useState(false);

  const groups = useMemo(() => {
    const meta = mapData.collectionMeta || {};
    return Object.entries(island.collections || {})
      .filter(([, items]) => Array.isArray(items) && items.length > 0)
      .map(([key, items]) => ({
        key,
        title: meta[key]?.title || key,
        icon: meta[key]?.icon || "",
        items: items as MapItem[],
      }));
  }, [island]);

  const islandKeys = useMemo(
    () =>
      groups.flatMap((g) =>
        g.items.map((it) => ({ key: `${zone.id}:${island.id}:${g.key}:${it.id}` }))
      ),
    [groups, zone.id, island.id]
  );
  const islandFound = islandKeys.filter((k) => found[k.key]).length;

  const puzzle = island.puzzle;
  const puzzleImages = puzzle ? [...new Set([...(puzzle.images || []), ...(puzzle.image ? [puzzle.image] : [])].filter(Boolean))] : [];
  const puzzleText = (puzzle?.text || "").trim();
  const puzzleSolution = (puzzle?.solution || "").trim();

  return (
    <div className="card fade-up relative overflow-hidden">
      <button
        type="button"
        onClick={onClose}
        className="absolute right-3 top-3 z-10 grid h-8 w-8 place-items-center rounded-full border border-line bg-bg/70 text-muted backdrop-blur transition-colors hover:text-fg"
        aria-label="Закрыть описание островка"
      >
        <X className="h-4 w-4" />
      </button>

      <div className="relative aspect-[16/9] w-full overflow-hidden border-b border-line bg-surface-2">
        {island.image && !imgFailed ? (
          <img src={island.image} alt={island.name} className="h-full w-full object-cover" loading="lazy" onError={() => setImgFailed(true)} />
        ) : (
          <div className="grid h-full w-full place-items-center bg-gradient-to-br from-primary/20 to-surface text-4xl">🏝️</div>
        )}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
        <div className="absolute bottom-3 left-4 right-12">
          <div className="text-[10.5px] font-extrabold uppercase tracking-[0.14em] text-white/70">Островок</div>
          <h2 className="font-display text-xl font-bold leading-tight text-white">{island.name}</h2>
        </div>
      </div>

      <div className="space-y-5 p-5">
        {(island.description || island.starCount) && (
          <div>
            {island.description && <p className="text-[13px] leading-relaxed text-muted">{island.description}</p>}
            {!!island.starCount && (
              <div className="mt-3 flex items-center gap-2">
                <div className="flex items-center gap-1">
                  {Array.from({ length: Math.min(island.starCount, 6) }).map((_, i) => (
                    <img key={i} src={island.starImage} alt="" className="h-5 w-5 object-contain" loading="lazy" />
                  ))}
                </div>
                <span className="text-[12px] font-bold text-fg/85">
                  {island.starCount} {plural(island.starCount, ["странствующая звезда", "странствующие звезды", "странствующих звёзд"])}
                </span>
              </div>
            )}
          </div>
        )}

        {puzzle && (puzzleText || puzzleSolution || puzzleImages.length > 0) && (
          <div className="rounded-2xl border border-line bg-white/[0.03] p-4">
            <div className="mb-2.5 flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-[0.12em] text-muted">
              <Sparkles className="h-3.5 w-3.5 text-accent" /> Загадка островка
            </div>
            {puzzleImages.length > 0 && (
              <div className="mb-3 flex gap-2 overflow-x-auto pb-1">
                {puzzleImages.map((src, i) => (
                  <a
                    key={src}
                    href={src}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="relative aspect-video w-32 shrink-0 overflow-hidden rounded-xl border border-line bg-surface-2"
                    title="Открыть изображение"
                  >
                    {!puzzleFailed ? (
                      <img src={src} alt={`Загадка ${i + 1}`} className="h-full w-full object-cover" loading="lazy" />
                    ) : (
                      <span className="grid h-full w-full place-items-center text-lg">🖼️</span>
                    )}
                  </a>
                ))}
              </div>
            )}
            {puzzleText && <p className="text-[13px] leading-relaxed text-fg/85">{puzzleText}</p>}
            {puzzleSolution && (
              <div className="mt-3">
                <button type="button" onClick={() => setShowSolution((v) => !v)} className="btn btn-sm">
                  {showSolution ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                  {showSolution ? "Скрыть решение" : "Показать решение"}
                </button>
                {showSolution && (
                  <div className="mt-3 rounded-xl border border-[#3ddc97]/35 bg-[#3ddc97]/[0.08] p-3 text-[13px] leading-relaxed text-fg/90">
                    {puzzleSolution}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {groups.length > 0 && (
          <div>
            <div className="mb-1 flex items-center justify-between gap-2">
              <h3 className="font-display text-base font-bold">Коллекции на островке</h3>
              <span className="rounded-full border border-line bg-white/5 px-2.5 py-0.5 text-[11.5px] font-bold text-muted">
                {islandFound} / {islandKeys.length}
              </span>
            </div>
            <ProgressBar value={islandFound} total={islandKeys.length} tone={islandKeys.length > 0 && islandFound === islandKeys.length ? "mint" : "primary"} className="mb-3 mt-2" />
            <div className="space-y-3.5">
              {groups.map((g) => (
                <div key={g.key}>
                  <div className="mb-1.5 flex items-center gap-2 text-[11.5px] font-extrabold uppercase tracking-wider text-muted">
                    {g.icon && <span aria-hidden>{g.icon}</span>}
                    {g.title}
                  </div>
                  <div className="grid gap-1.5 sm:grid-cols-2 lg:grid-cols-1">
                    {g.items.map((it) => {
                      const key = `${zone.id}:${island.id}:${g.key}:${it.id}`;
                      const isFound = !!found[key];
                      return (
                        <button
                          key={it.id}
                          type="button"
                          onClick={() => onToggle(key)}
                          aria-pressed={isFound}
                          title={it.description || it.name}
                          className={cn(
                            "flex items-center gap-2.5 rounded-xl border p-2 text-left transition-all",
                            isFound
                              ? "border-[#3ddc97]/45 bg-[#3ddc97]/[0.08] opacity-75"
                              : "border-line bg-white/[0.03] hover:border-line-strong hover:bg-white/[0.06]"
                          )}
                        >
                          <span className="grid h-8 w-8 shrink-0 place-items-center overflow-hidden rounded-lg border border-line bg-surface-2">
                            {it.image ? (
                              <img src={it.image} alt="" className="h-full w-full object-contain p-0.5" loading="lazy" />
                            ) : (
                              <MapPin className="h-4 w-4 text-muted" />
                            )}
                          </span>
                          <span className={cn("min-w-0 flex-1 truncate text-[12.5px] font-semibold", isFound && "line-through text-muted")}>{it.name}</span>
                          <span
                            className={cn(
                              "grid h-5 w-5 shrink-0 place-items-center rounded-full border-2 transition-colors",
                              isFound ? "border-[#3ddc97] bg-[#3ddc97] text-[#06281d]" : "border-line-strong text-transparent"
                            )}
                          >
                            <Check className="h-3 w-3" />
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function InteractiveMap() {
  usePageTitle("Интерактивная карта Астровояжа");
  const zones = mapData.zones || [];
  const [zoneId, setZoneId] = useState(() => zones[0]?.id || "");
  const zone = zones.find((z) => z.id === zoneId) || zones[0];
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [markerInfo, setMarkerInfo] = useState<string | null>(null);
  const [found, setFound] = useLocalStorageState<FoundMap>("ph2-map-found", {});
  const [mapFailed, setMapFailed] = useState(false);

  useEffect(() => {
    setSelectedId(null);
    setMarkerInfo(null);
    setMapFailed(false);
  }, [zoneId]);

  const selected = useMemo(() => (zone?.islands || []).find((i) => i.id === selectedId) || null, [zone, selectedId]);

  const zoneStats = useMemo(() => {
    const map: Record<string, { total: number; found: number }> = {};
    for (const z of zones) {
      const items = zoneItems(z);
      map[z.id] = { total: items.length, found: items.filter((x) => found[x.key]).length };
    }
    return map;
  }, [zones, found]);

  if (!zone) {
    return (
      <div className="mx-auto w-full max-w-3xl px-4 py-20 text-center sm:px-6">
        <h1 className="font-display text-2xl font-bold">Карта недоступна</h1>
        <p className="mt-2 text-sm text-muted">Данные карты не загружены.</p>
      </div>
    );
  }

  const stats = zoneStats[zone.id] || { total: 0, found: 0 };
  const legend = Object.entries(mapData.collectionMeta || {});
  const islands = zone.islands || [];
  const markers = zone.markers || [];

  const toggleFound = (key: string) => {
    setFound((prev) => {
      const next = { ...prev };
      if (next[key]) delete next[key];
      else next[key] = true;
      return next;
    });
  };

  const resetZone = () => {
    setFound((prev) => {
      const next = { ...prev };
      const prefix = `${zone.id}:`;
      for (const k of Object.keys(next)) if (k.startsWith(prefix)) delete next[k];
      return next;
    });
  };

  const onMarkerClick = (id: string) => {
    const m = markers.find((x) => x.id === id);
    if (!m) return;
    if (m.type === "transition" && m.transitionZoneId && zones.some((z) => z.id === m.transitionZoneId)) {
      setZoneId(m.transitionZoneId);
      return;
    }
    setMarkerInfo(m.text || "Точка быстрого перемещения");
  };

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 sm:py-10">
      <Link to="/tools" className="mb-5 inline-flex items-center gap-1.5 text-[13px] font-bold text-muted transition-colors hover:text-fg">
        <ArrowLeft className="h-4 w-4" /> Все инструменты
      </Link>

      <PageHeader
        eyebrow="Инструмент"
        title="Интерактивная карта Астровояжа"
        description="Выбирайте зону, нажимайте на островки, чтобы увидеть существ, цветы, ресурсы и решения загадок. Отмечайте найденное — прогресс сохраняется в браузере."
        icon={<Compass className="h-7 w-7 text-primary" />}
      >
        <div className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-1">
          {zones.map((z) => (
            <button key={z.id} type="button" onClick={() => setZoneId(z.id)} className={cn("pill-tab inline-flex shrink-0 items-center gap-2", z.id === zone.id && "active")}>
              {z.name}
              <span className="rounded-full bg-white/10 px-1.5 py-0.5 text-[10.5px] font-bold opacity-80">
                {(zoneStats[z.id]?.found || 0)}/{(zoneStats[z.id]?.total || 0)}
              </span>
            </button>
          ))}
        </div>
      </PageHeader>

      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_390px]">
        {/* MAP */}
        <div className="space-y-4">
          <div className="card relative overflow-hidden p-2 sm:p-3">
            <div className="relative overflow-hidden rounded-[20px] border border-line bg-[#081029]">
              {zone.mapImage && !mapFailed ? (
                <img
                  src={zone.mapImage}
                  alt={`Карта: ${zone.name}`}
                  className="block h-auto w-full select-none"
                  loading="eager"
                  draggable={false}
                  onError={() => setMapFailed(true)}
                />
              ) : (
                <div className="grid aspect-[16/10] w-full place-items-center bg-gradient-to-br from-[#101c44] via-[#0a1230] to-[#1a1238] text-center">
                  <div>
                    <div className="text-4xl">🗺️</div>
                    <p className="mt-2 px-6 text-sm text-white/60">Изображение карты не загрузилось, но островки и отметки доступны ниже на схеме.</p>
                  </div>
                </div>
              )}

              {/* subtle vignette */}
              <div className="pointer-events-none absolute inset-0 rounded-[20px] shadow-[inset_0_0_80px_rgba(3,7,25,0.55)]" />

              {/* markers */}
              {markers.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => onMarkerClick(m.id)}
                  title={m.text || ""}
                  aria-label={m.text || "Метка на карте"}
                  className="group absolute z-10 -translate-x-1/2 -translate-y-1/2"
                  style={{ left: `${m.x}%`, top: `${m.y}%` }}
                >
                  <span
                    className={cn(
                      "grid place-items-center rounded-full border bg-bg/75 p-1.5 shadow-xl backdrop-blur transition-transform duration-200 group-hover:scale-110",
                      m.type === "transition" ? "border-[#ffd27a]/60 shadow-[#f5b942]/25" : "border-[#7fd6ff]/60 shadow-[#4cb8ff]/25"
                    )}
                  >
                    {m.icon ? (
                      <img src={m.icon} alt="" className="h-7 w-7 object-contain sm:h-8 sm:w-8" loading="lazy" />
                    ) : (
                      <MapPin className="h-5 w-5 text-accent" />
                    )}
                  </span>
                  {m.text && (
                    <span className="pointer-events-none absolute left-1/2 top-full z-20 mt-1.5 hidden -translate-x-1/2 whitespace-nowrap rounded-lg border border-line bg-bg/95 px-2.5 py-1 text-[11px] font-bold text-fg shadow-xl backdrop-blur group-hover:block">
                      {m.text}
                    </span>
                  )}
                </button>
              ))}

              {/* islands */}
              {islands.map((island) => {
                const isSel = island.id === selectedId;
                const items = zoneItems({ ...zone, islands: [island] });
                const allFound = items.length > 0 && items.every((x) => found[x.key]);
                const labelPos = island.labelPosition || "bottom";
                const labelClass =
                  labelPos === "top"
                    ? "bottom-full mb-1.5"
                    : labelPos === "left"
                      ? "right-full top-1/2 mr-1.5 -translate-y-1/2"
                      : labelPos === "right"
                        ? "left-full top-1/2 ml-1.5 -translate-y-1/2"
                        : "top-full mt-1.5";
                return (
                  <button
                    key={island.id}
                    type="button"
                    onClick={() => {
                      setSelectedId(island.id);
                      setMarkerInfo(null);
                    }}
                    aria-label={`Островок ${island.name}`}
                    aria-pressed={isSel}
                    className={cn(
                      "group absolute z-[5] -translate-x-1/2 -translate-y-1/2 rounded-full transition-all duration-200",
                      isSel ? "z-20 scale-110" : "hover:z-20 hover:scale-110"
                    )}
                    style={{ left: `${island.x}%`, top: `${island.y}%` }}
                  >
                    <span
                      className={cn(
                        "relative grid h-9 w-9 place-items-center rounded-full border-2 bg-bg/80 shadow-lg backdrop-blur sm:h-10 sm:w-10",
                        isSel
                          ? "border-accent shadow-[0_0_0_4px_rgba(255,207,112,0.28),0_10px_25px_-8px_rgba(0,0,0,0.8)]"
                          : allFound
                            ? "border-[#3ddc97]/80"
                            : "border-white/55 hover:border-primary"
                      )}
                    >
                      {island.markerImage ? (
                        <img src={island.markerImage} alt="" className="h-6 w-6 object-contain sm:h-7 sm:w-7" loading="lazy" />
                      ) : (
                        <span className="text-base">🏝️</span>
                      )}
                      {allFound && (
                        <span className="absolute -right-1 -top-1 grid h-4 w-4 place-items-center rounded-full bg-[#3ddc97] text-[#06281d] shadow">
                          <Check className="h-2.5 w-2.5" />
                        </span>
                      )}
                    </span>
                    <span
                      className={cn(
                        "pointer-events-none absolute left-1/2 z-30 -translate-x-1/2 whitespace-nowrap rounded-lg border border-line bg-bg/95 px-2.5 py-1 text-[11.5px] font-bold text-fg shadow-xl backdrop-blur",
                        labelClass,
                        isSel || island.showLabel ? "block" : "hidden group-hover:block"
                      )}
                    >
                      {island.name}
                    </span>
                  </button>
                );
              })}

              {markerInfo && (
                <div className="absolute bottom-3 left-3 right-3 z-30 flex items-start gap-2.5 rounded-2xl border border-line bg-bg/95 p-3 text-[12.5px] font-semibold text-fg shadow-2xl backdrop-blur">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-sky" />
                  <span className="flex-1">{markerInfo}</span>
                  <button type="button" onClick={() => setMarkerInfo(null)} className="grid h-6 w-6 place-items-center rounded-full text-muted hover:bg-white/10 hover:text-fg" aria-label="Закрыть">
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* zone summary */}
          <div className="card p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-primary">Текущая зона</div>
                <h2 className="mt-1 font-display text-xl font-bold">{zone.name}</h2>
              </div>
              <div className="text-right">
                <div className="text-[13px] font-bold">
                  Собрано: <span className="text-primary">{stats.found}</span> / {stats.total}
                </div>
                <div className="text-[11.5px] font-semibold text-muted">
                  {islands.length} островков · {islands.filter((i) => i.puzzle).length} загадок
                </div>
              </div>
            </div>
            <ProgressBar value={stats.found} total={stats.total} tone={stats.total > 0 && stats.found === stats.total ? "mint" : "primary"} className="mt-3.5" />
            {stats.found > 0 && (
              <button type="button" onClick={resetZone} className="mt-3 text-[12px] font-bold text-muted underline-offset-2 hover:text-danger hover:underline">
                Сбросить отметки этой зоны
              </button>
            )}

            {zone.neighbors && zone.neighbors.length > 0 && (
              <div className="mt-5 border-t border-line pt-4">
                <div className="mb-2.5 text-[11px] font-extrabold uppercase tracking-[0.14em] text-muted">Соседи зоны</div>
                <div className="flex flex-wrap gap-2">
                  {zone.neighbors.map((mn) => {
                    const ours = neighbors.find((n) => n.name === mn.name);
                    const content = (
                      <>
                        <img src={ours?.icon || mn.image} alt={mn.name} className="h-7 w-7 rounded-full border border-line object-cover" loading="lazy" />
                        <span>{mn.name}</span>
                        {ours && <ChevronRight className="h-3.5 w-3.5 text-muted" />}
                      </>
                    );
                    return ours ? (
                      <Link key={mn.id} to={`/neighbors/${ours.slug}`} className="inline-flex items-center gap-2 rounded-full border border-line bg-white/[0.03] py-1 pl-1 pr-2.5 text-[12.5px] font-bold transition-colors hover:border-primary/45 hover:text-primary">
                        {content}
                      </Link>
                    ) : (
                      <span key={mn.id} className="inline-flex items-center gap-2 rounded-full border border-line bg-white/[0.03] py-1 pl-1 pr-3 text-[12.5px] font-bold">
                        {content}
                      </span>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* legend */}
          <div className="card p-5">
            <div className="mb-3 flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-[0.14em] text-muted">
              <Star className="h-3.5 w-3.5 text-accent" /> Что можно найти на островках
            </div>
            <div className="flex flex-wrap gap-2">
              {legend.map(([key, v]) => (
                <span key={key} className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white/[0.03] px-3 py-1 text-[12px] font-semibold">
                  {v.icon && <span aria-hidden>{v.icon}</span>}
                  {v.title || key}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* PANEL */}
        <div className="lg:sticky lg:top-20">
          {selected ? (
            <IslandPanel
              key={`${zone.id}:${selected.id}`}
              zone={zone}
              island={selected}
              found={found}
              onToggle={toggleFound}
              onClose={() => setSelectedId(null)}
            />
          ) : (
            <div className="card p-5">
              <div className="flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-[0.14em] text-primary">
                <MapPin className="h-3.5 w-3.5" /> Подсказка
              </div>
              <h2 className="mt-2 font-display text-lg font-bold">Выберите островок на карте</h2>
              <p className="mt-2 text-[13px] leading-relaxed text-muted">
                Нажмите на маркер островка, чтобы увидеть его обитателей, растения, ресурсы, количество странствующих
                звёзд и решение загадки. Отмечайте найденные коллекции — счётчик зоны обновится автоматически.
              </p>
              <div className="mt-4 space-y-1.5">
                {islands.map((island) => {
                  const items = zoneItems({ ...zone, islands: [island] });
                  const f = items.filter((x) => found[x.key]).length;
                  return (
                    <button
                      key={island.id}
                      type="button"
                      onClick={() => setSelectedId(island.id)}
                      className="flex w-full items-center gap-2.5 rounded-xl border border-line bg-white/[0.03] px-3 py-2.5 text-left text-[13px] font-bold transition-colors hover:border-primary/45 hover:bg-white/[0.06]"
                    >
                      {island.markerImage ? (
                        <img src={island.markerImage} alt="" className="h-6 w-6 shrink-0 object-contain" loading="lazy" />
                      ) : (
                        <span>🏝️</span>
                      )}
                      <span className="min-w-0 flex-1 truncate">{island.name}</span>
                      <span className={cn("shrink-0 text-[11.5px] font-bold", f === items.length && items.length > 0 ? "text-[#3ddc97]" : "text-muted")}>
                        {f}/{items.length}
                      </span>
                      <ChevronRight className="h-3.5 w-3.5 shrink-0 text-muted" />
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
