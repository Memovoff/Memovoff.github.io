import { useMemo, useState } from "react";
import { Search, X, SlidersHorizontal } from "lucide-react";
import { posts } from "../lib/data/posts";
import { cn, norm, usePageTitle } from "../lib/utils";
import { PageHeader } from "../components/ui";
import PostCard from "../components/PostCard";

const CATS = ["Все", "Новости", "Полезное", "Информация", "Обновления"];

export default function Articles() {
  usePageTitle("Статьи и гайды");
  const [query, setQuery] = useState("");
  const [cat, setCat] = useState("Все");
  const [visible, setVisible] = useState(9);

  const sorted = useMemo(() => [...posts].sort((a, b) => +new Date(b.date) - +new Date(a.date)), []);
  const counts = useMemo(() => {
    const map: Record<string, number> = { Все: sorted.length };
    for (const c of CATS) if (c !== "Все") map[c] = sorted.filter((p) => p.categories.includes(c)).length;
    return map;
  }, [sorted]);

  const filtered = useMemo(() => {
    const q = norm(query);
    return sorted.filter((p) => {
      if (cat !== "Все" && !p.categories.includes(cat)) return false;
      if (q && !norm(`${p.title} ${p.excerpt} ${p.categories.join(" ")}`).includes(q)) return false;
      return true;
    });
  }, [sorted, cat, query]);

  const isDefault = cat === "Все" && !query.trim();
  const featured = isDefault ? filtered[0] : null;
  const rest = featured ? filtered.slice(1) : filtered;
  const shown = rest.slice(0, visible);

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 sm:py-10">
      <PageHeader
        eyebrow="База знаний"
        title="Статьи и гайды по Petit Planet"
        description="Новости, полезные руководства, информация о персонажах и разборы обновлений. Всё, что поможет комфортно играть и ничего не пропустить."
        icon={<img src="https://petithub.ru/wp-content/uploads/2026/04/quill_pen__astrology_book_icon.webp" alt="" className="h-full w-full object-contain" />}
      >
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative w-full lg:max-w-sm">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
            <input
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setVisible(9);
              }}
              placeholder="Поиск по статьям…"
              className="input pl-10 pr-9"
              aria-label="Поиск по статьям"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                className="absolute right-3 top-1/2 grid h-6 w-6 -translate-y-1/2 place-items-center rounded-full text-muted hover:bg-white/10 hover:text-fg"
                aria-label="Очистить поиск"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
          <div className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-1">
            <SlidersHorizontal className="hidden h-4 w-4 shrink-0 text-muted sm:block" />
            {CATS.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => {
                  setCat(c);
                  setVisible(9);
                }}
                className={cn("pill-tab shrink-0", cat === c && "active")}
              >
                {c}
                <span className="ml-1.5 text-[11px] opacity-60">{counts[c] || 0}</span>
              </button>
            ))}
          </div>
        </div>
      </PageHeader>

      {filtered.length === 0 ? (
        <div className="card p-10 text-center">
          <div className="text-4xl">🔭</div>
          <h3 className="mt-3 font-display text-lg font-bold">Ничего не найдено</h3>
          <p className="mt-1.5 text-sm text-muted">Попробуйте изменить запрос или выбрать другую категорию.</p>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setCat("Все");
            }}
            className="btn btn-primary mt-5"
          >
            Сбросить фильтры
          </button>
        </div>
      ) : (
        <>
          {featured && (
            <div className="mb-6">
              <PostCard post={featured} featured />
            </div>
          )}
          <div className="mb-5 text-[13px] font-semibold text-muted">
            {isDefault ? `Ещё ${rest.length} материалов` : `Найдено материалов: ${filtered.length}`}
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {shown.map((p) => (
              <PostCard key={p.id} post={p} />
            ))}
          </div>
          {rest.length > visible && (
            <div className="mt-8 flex justify-center">
              <button type="button" onClick={() => setVisible((v) => v + 9)} className="btn">
                Показать ещё ({rest.length - visible})
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
