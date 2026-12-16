import { useEffect, useMemo, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { ArrowLeft, Check, ChefHat, Eye, EyeOff, RotateCcw, Search, X } from "lucide-react";
import { collectionBySlug, loadCollection } from "../lib/data/collections";
import type { Collection, CollectionItem } from "../lib/types";
import { collectionDescription } from "../lib/collectionText";
import { accent, cn, norm, plural, useLocalStorageState, usePageTitle } from "../lib/utils";
import { PageHeader, ProgressBar } from "../components/ui";
import SmartImage from "../components/SmartImage";

const PAGE_SIZE = 48;

type FlatItem = CollectionItem & { section: string };

function Fields({ columns, cells, skipTitle }: { columns: string[]; cells: string[]; skipTitle: boolean }) {
  const rows: { label: string; value: string }[] = [];
  columns.forEach((col, i) => {
    if (skipTitle && i === 0) return;
    const value = (cells[i] || "").trim();
    if (!value || value === "—") return;
    rows.push({ label: col, value });
  });
  if (!rows.length) return null;
  return (
    <dl className="mt-2.5 space-y-1">
      {rows.map((r) => (
        <div key={r.label} className="flex items-baseline justify-between gap-2 text-[12px] leading-snug">
          <dt className="shrink-0 font-semibold text-muted">{r.label}</dt>
          <dd className="min-w-0 text-right font-bold text-fg/90">{r.value}</dd>
        </div>
      ))}
    </dl>
  );
}

function RecipeBody({ columns, cells }: { columns: string[]; cells: string[] }) {
  const inst = cells[1];
  const type = cells[2];
  const quality = cells[3];
  const ings = cells.slice(4).filter((x) => x && x !== "—");
  return (
    <div className="mt-2.5">
      <div className="flex flex-wrap gap-1.5">
        {inst && inst !== "—" && (
          <span className="inline-flex items-center gap-1 rounded-full border border-line bg-white/5 px-2 py-0.5 text-[11px] font-bold text-muted">
            <ChefHat className="h-3 w-3" /> {inst}
          </span>
        )}
        {type && type !== "—" && (
          <span className="rounded-full border border-[#ff8a3d]/35 bg-[#ff8a3d]/12 px-2 py-0.5 text-[11px] font-bold text-[#ffb16e]">{type}</span>
        )}
        {quality && quality !== "—" && (
          <span className="rounded-full border border-line bg-white/5 px-2 py-0.5 text-[11px] font-bold text-muted">{quality}</span>
        )}
      </div>
      {ings.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-1">
          {ings.map((ing, i) => (
            <span key={i} className="rounded-lg border border-line bg-white/[0.03] px-1.5 py-0.5 text-[11px] font-semibold text-fg/80">
              {ing}
            </span>
          ))}
        </div>
      )}
      {columns.length > 4 && <span className="sr-only">{columns.join(", ")}</span>}
    </div>
  );
}

function CollectionInner({ c }: { c: Collection }) {
  const [searchParams] = useSearchParams();
  const initialQ = searchParams.get("q") || "";
  const [query, setQuery] = useState(initialQ);
  const [section, setSection] = useState<string>("all");
  const [hideCollected, setHideCollected] = useState(false);
  const [visible, setVisible] = useState(PAGE_SIZE);
  const [tracked, setTracked] = useLocalStorageState<Record<string, boolean>>(`ph2-col-${c.slug}`, {});

  useEffect(() => {
    setQuery(initialQ);
    setVisible(PAGE_SIZE);
  }, [initialQ]);

  const a = accent(c.color);
  const hasNumbers = c.columns[0] === "№";
  const isRecipe = c.slug === "recipes";

  const all = useMemo<FlatItem[]>(
    () => c.sections.flatMap((s) => s.items.map((it) => ({ ...it, section: s.name }))),
    [c]
  );

  const sectionCounts = useMemo(() => {
    const m: Record<string, number> = { all: all.length };
    for (const it of all) m[it.section] = (m[it.section] || 0) + 1;
    return m;
  }, [all]);

  const collectedCount = useMemo(() => all.filter((it) => tracked[it.id]).length, [all, tracked]);

  const filtered = useMemo(() => {
    const q = norm(query);
    return all.filter((it) => {
      if (section !== "all" && it.section !== section) return false;
      if (hideCollected && tracked[it.id]) return false;
      if (q) {
        const hay = norm([...it.cells, it.section].join(" "));
        if (!wordsMatch(hay, q)) return false;
      }
      return true;
    });
  }, [all, section, hideCollected, tracked, query]);

  const shown = filtered.slice(0, visible);
  const pct = all.length ? Math.round((collectedCount / all.length) * 100) : 0;

  const toggle = (id: string) => {
    setTracked((prev) => {
      const next = { ...prev };
      if (next[id]) delete next[id];
      else next[id] = true;
      return next;
    });
  };

  const reset = () => {
    setTracked({});
  };

  const sections = c.sections.filter((s) => s.items.length > 0);

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 sm:py-10">
      <Link to="/collections" className="mb-5 inline-flex items-center gap-1.5 text-[13px] font-bold text-muted transition-colors hover:text-fg">
        <ArrowLeft className="h-4 w-4" /> Все коллекции
      </Link>

      <PageHeader
        eyebrow="Коллекция · трекер"
        title={c.title}
        description={collectionDescription(c)}
        icon={<SmartImage src={c.icon} alt={c.title} className={cn("h-full w-full rounded-xl border", a.border, a.bg)} imgClassName="object-contain p-1.5" eager />}
      >
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative w-full lg:max-w-md">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
            <input
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setVisible(PAGE_SIZE);
              }}
              placeholder={`Поиск в коллекции «${c.title}»…`}
              className="input pl-10 pr-9"
              aria-label="Поиск по коллекции"
            />
            {query && (
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setVisible(PAGE_SIZE);
                }}
                className="absolute right-3 top-1/2 grid h-6 w-6 -translate-y-1/2 place-items-center rounded-full text-muted hover:bg-white/10 hover:text-fg"
                aria-label="Очистить поиск"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <div className="w-full max-w-md">
            <div className="flex flex-wrap items-center justify-between gap-2 text-[12.5px] font-bold">
              <span>
                Собрано: <span className="text-primary">{collectedCount}</span> / {all.length}
                <span className="ml-1.5 text-muted">({pct}%)</span>
              </span>
              {collectedCount > 0 && (
                <button type="button" onClick={reset} className="inline-flex items-center gap-1 text-[12px] font-bold text-muted hover:text-danger">
                  <RotateCcw className="h-3.5 w-3.5" /> Сбросить прогресс
                </button>
              )}
            </div>
            <ProgressBar value={collectedCount} total={all.length} tone={pct === 100 ? "mint" : "primary"} className="mt-2" />
          </div>
        </div>
      </PageHeader>

      {/* section chips */}
      {sections.length > 1 && (
        <div className="no-scrollbar -mx-1 mb-5 flex items-center gap-2 overflow-x-auto px-1 pb-1">
          <button
            type="button"
            onClick={() => {
              setSection("all");
              setVisible(PAGE_SIZE);
            }}
            className={cn("pill-tab shrink-0", section === "all" && "active")}
          >
            Все
            <span className="ml-1.5 text-[11px] opacity-60">{sectionCounts.all || 0}</span>
          </button>
          {sections.map((s) => (
            <button
              key={s.name || "_"}
              type="button"
              onClick={() => {
                setSection(s.name);
                setVisible(PAGE_SIZE);
              }}
              className={cn("pill-tab shrink-0", section === s.name && "active")}
            >
              {s.name || "Без раздела"}
              <span className="ml-1.5 text-[11px] opacity-60">{sectionCounts[s.name] || 0}</span>
            </button>
          ))}
        </div>
      )}

      {/* toolbar */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="text-[13px] font-semibold text-muted">
          {filtered.length === all.length ? (
            <>Показано {shown.length} из {all.length}</>
          ) : (
            <>
              Найдено: {filtered.length} {plural(filtered.length, ["предмет", "предмета", "предметов"])}
            </>
          )}
        </div>
        <button
          type="button"
          onClick={() => {
            setHideCollected((v) => !v);
            setVisible(PAGE_SIZE);
          }}
          className={cn("pill-tab inline-flex items-center gap-1.5", hideCollected && "active")}
          aria-pressed={hideCollected}
        >
          {hideCollected ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
          Скрыть собранные
        </button>
      </div>

      {shown.length === 0 ? (
        <div className="card p-10 text-center">
          <div className="text-4xl">🔍</div>
          <h3 className="mt-3 font-display text-lg font-bold">Ничего не найдено</h3>
          <p className="mt-1.5 text-sm text-muted">
            {all.length === 0 ? "Коллекция пока пуста." : "Попробуйте изменить запрос, раздел или отключить скрытие собранных."}
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setSection("all");
              setHideCollected(false);
            }}
            className="btn btn-primary mt-5"
          >
            Сбросить фильтры
          </button>
        </div>
      ) : (
        <>
          <div className={cn("grid gap-3.5 sm:grid-cols-2", isRecipe ? "lg:grid-cols-3 xl:grid-cols-4" : "lg:grid-cols-3 xl:grid-cols-5")}>
            {shown.map((it) => {
              const isDone = !!tracked[it.id];
              const name = hasNumbers ? it.cells[1] : it.cells[0];
              return (
                <article
                  key={it.id}
                  className={cn(
                    "card group relative flex flex-col p-3.5 transition-all",
                    isDone ? "border-[#3ddc97]/45 bg-[#3ddc97]/[0.06]" : "hover:border-line-strong"
                  )}
                >
                  <div className="relative">
                    <SmartImage
                      src={it.img}
                      alt={name}
                      className={cn("w-full rounded-2xl border border-line", isRecipe ? "aspect-[16/10]" : "aspect-square")}
                      imgClassName={cn("transition-transform duration-300 group-hover:scale-[1.04]", isRecipe ? "object-contain p-3" : "object-contain p-2")}
                    />
                    {hasNumbers && (
                      <span className="absolute left-2 top-2 rounded-lg border border-line bg-bg/80 px-2 py-0.5 font-mono text-[11px] font-bold text-muted backdrop-blur">
                        № {it.cells[0]}
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => toggle(it.id)}
                      aria-pressed={isDone}
                      aria-label={isDone ? `Убрать «${name}» из собранных` : `Отметить «${name}» собранным`}
                      title={isDone ? "Собрано — нажмите, чтобы снять отметку" : "Отметить как собранное"}
                      className={cn(
                        "absolute right-2 top-2 grid h-8 w-8 place-items-center rounded-full border-2 backdrop-blur transition-all",
                        isDone
                          ? "border-[#3ddc97] bg-[#3ddc97] text-[#06281d] shadow-lg shadow-[#3ddc97]/30"
                          : "border-line-strong bg-bg/70 text-muted hover:border-primary hover:text-fg"
                      )}
                    >
                      <Check className={cn("h-4 w-4", !isDone && "opacity-0 transition-opacity group-hover:opacity-50")} />
                    </button>
                  </div>

                  <div className="mt-3 flex flex-1 flex-col">
                    {it.section && sections.length > 1 && (
                      <span className="mb-1 text-[10.5px] font-extrabold uppercase tracking-[0.1em] text-muted">{it.section}</span>
                    )}
                    <h3 className={cn("text-[14px] font-bold leading-snug", isDone && "text-fg/70")}>{name}</h3>
                    {isRecipe ? (
                      <RecipeBody columns={c.columns} cells={it.cells} />
                    ) : (
                      <Fields columns={c.columns} cells={it.cells} skipTitle={!hasNumbers} />
                    )}
                  </div>
                </article>
              );
            })}
          </div>

          {filtered.length > visible && (
            <div className="mt-8 flex flex-col items-center gap-2">
              <button type="button" onClick={() => setVisible((v) => v + PAGE_SIZE)} className="btn">
                Показать ещё ({Math.min(PAGE_SIZE, filtered.length - visible)} из {filtered.length - visible})
              </button>
              <span className="text-[12px] text-muted">Загружено {shown.length} из {filtered.length}</span>
            </div>
          )}
        </>
      )}
    </div>
  );
}

function wordsMatch(hay: string, q: string) {
  return q.split(/\s+/).filter(Boolean).every((w) => hay.includes(w));
}

export default function CollectionPage({ slug: slugProp }: { slug?: string }) {
  const params = useParams();
  const slug = slugProp ?? params.slug ?? "";
  const meta = collectionBySlug(slug);
  usePageTitle(meta ? meta.title : "Коллекция не найдена");
  const [c, setC] = useState<Collection | null>(null);

  useEffect(() => {
    let alive = true;
    setC(null);
    if (meta) {
      loadCollection(meta.slug).then((data) => {
        if (alive) setC(data);
      });
    }
    return () => {
      alive = false;
    };
  }, [meta]);

  if (!meta) {
    return (
      <div className="mx-auto w-full max-w-3xl px-4 py-20 text-center sm:px-6">
        <div className="text-5xl">📦</div>
        <h1 className="mt-4 font-display text-2xl font-bold">Коллекция не найдена</h1>
        <p className="mt-2 text-sm text-muted">Возможно, ссылка устарела. Выберите нужный раздел в списке всех коллекций.</p>
        <Link to="/collections" className="btn btn-primary mt-6">
          <ArrowLeft className="h-4 w-4" /> Все коллекции
        </Link>
      </div>
    );
  }

  if (!c) {
    return (
      <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 sm:py-10">
        <div className="card flex items-center gap-3 p-6 text-sm font-semibold text-muted" aria-busy="true">
          <span className="h-5 w-5 animate-spin rounded-full border-2 border-line border-t-primary" aria-hidden />
          Загружаем коллекцию «{meta.title}»…
        </div>
      </div>
    );
  }

  return <CollectionInner key={c.slug} c={c} />;
}
