import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Search, X, CornerDownLeft } from "lucide-react";
import { searchAll, type SearchEntry } from "../lib/search";
import { cn } from "../lib/utils";

const typeStyles: Record<string, string> = {
  "Статья": "bg-[#8b6cff]/15 text-[#b7a6ff] border-[#8b6cff]/30",
  "Сосед": "bg-[#2dd4bf]/15 text-[#6ee7c8] border-[#2dd4bf]/30",
  "Коллекция": "bg-[#ff77c2]/15 text-[#ffa6d6] border-[#ff77c2]/30",
  "Рецепт": "bg-[#ff8a3d]/15 text-[#ffb16e] border-[#ff8a3d]/30",
  "Промокод": "bg-[#f5b942]/15 text-[#ffd27a] border-[#f5b942]/30",
  "Галактика": "bg-[#4cb8ff]/15 text-[#7fd6ff] border-[#4cb8ff]/30",
  "Обновление": "bg-[#3ddc97]/15 text-[#8af0c4] border-[#3ddc97]/30",
  "Раздел": "bg-white/8 text-muted border-line",
};

export default function SearchPalette({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  const results = useMemo<SearchEntry[]>(() => {
    if (!query.trim()) {
      return searchAll("Petit", 8);
    }
    return searchAll(query, 40);
  }, [query]);

  useEffect(() => {
    if (open) {
      setQuery("");
      setActive(0);
      const t = window.setTimeout(() => inputRef.current?.focus(), 30);
      return () => window.clearTimeout(t);
    }
  }, [open]);

  useEffect(() => setActive(0), [query]);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  if (!open) return null;

  const go = (entry: SearchEntry) => {
    onClose();
    navigate(entry.to);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((a) => Math.min(results.length - 1, a + 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((a) => Math.max(0, a - 1));
    } else if (e.key === "Enter" && results[active]) {
      e.preventDefault();
      go(results[active]);
    } else if (e.key === "Escape") {
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-start justify-center bg-black/60 px-4 pt-[10vh] backdrop-blur-sm" onMouseDown={onClose}>
      <div
        className="fade-up w-full max-w-2xl overflow-hidden rounded-3xl border border-line bg-bg-soft/95 shadow-2xl shadow-black/60 backdrop-blur-2xl"
        onMouseDown={(e) => e.stopPropagation()}
        onKeyDown={onKeyDown}
        role="dialog"
        aria-modal="true"
        aria-label="Поиск по сайту"
      >
        <div className="flex items-center gap-3 border-b border-line px-4 py-3.5">
          <Search className="h-5 w-5 shrink-0 text-muted" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Статьи, соседи, предметы коллекций, промокоды…"
            className="w-full bg-transparent text-[15px] font-medium text-fg outline-none placeholder:text-muted"
          />
          <button type="button" onClick={onClose} className="grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-line text-muted hover:text-fg" aria-label="Закрыть поиск">
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="max-h-[60vh] overflow-y-auto p-2">
          {!query.trim() && <div className="px-3 pb-1 pt-2 text-[11px] font-bold uppercase tracking-[0.14em] text-muted">Популярное</div>}
          {results.length === 0 && (
            <div className="px-4 py-10 text-center text-sm text-muted">
              Ничего не найдено по запросу «{query}». Попробуйте изменить запрос.
            </div>
          )}
          {results.map((r, i) => (
            <button
              key={`${r.type}-${r.to}-${r.title}-${i}`}
              type="button"
              onMouseEnter={() => setActive(i)}
              onClick={() => go(r)}
              className={cn(
                "flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-left transition-colors",
                i === active ? "bg-white/8" : "hover:bg-white/5"
              )}
            >
              {r.icon ? (
                <span className="grid h-10 w-10 shrink-0 place-items-center overflow-hidden rounded-xl border border-line bg-surface-2">
                  <img src={r.icon} alt="" className="h-full w-full object-cover" loading="lazy" />
                </span>
              ) : (
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-line bg-surface-2 text-sm">🔎</span>
              )}
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[14px] font-bold text-fg">{r.title}</span>
                <span className="block truncate text-[12px] text-muted">{r.subtitle}</span>
              </span>
              <span className={cn("hidden shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-bold sm:inline", typeStyles[r.type] || typeStyles["Раздел"])}>
                {r.type}
              </span>
              {i === active && <CornerDownLeft className="hidden h-3.5 w-3.5 shrink-0 text-muted sm:block" />}
            </button>
          ))}
        </div>
        <div className="flex items-center justify-between gap-3 border-t border-line px-4 py-2.5 text-[11px] font-semibold text-muted">
          <span>↑ ↓ — выбрать · Enter — открыть · Esc — закрыть</span>
          <span>{results.length > 0 ? `Найдено: ${results.length}` : ""}</span>
        </div>
      </div>
    </div>
  );
}
