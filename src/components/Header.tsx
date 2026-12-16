import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { ChevronDown, Menu, Moon, Search, Sun, X } from "lucide-react";
import { navGroups } from "../lib/nav";
import { accent, cn } from "../lib/utils";

type Props = {
  theme: "dark" | "light";
  onToggleTheme: () => void;
  onOpenSearch: () => void;
};

export default function Header({ theme, onToggleTheme, onOpenSearch }: Props) {
  const [open, setOpen] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileGroup, setMobileGroup] = useState<string | null>(null);
  const location = useLocation();
  const wrapRef = useRef<HTMLDivElement>(null);
  const closeTimer = useRef<number | null>(null);

  useEffect(() => {
    setOpen(null);
    setMobileOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(null);
    };
    const onClick = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) setOpen(null);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onClick);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onClick);
    };
  }, []);

  const hoverOpen = (label: string) => {
    if (closeTimer.current) window.clearTimeout(closeTimer.current);
    setOpen(label);
  };
  const hoverClose = () => {
    if (closeTimer.current) window.clearTimeout(closeTimer.current);
    closeTimer.current = window.setTimeout(() => setOpen(null), 140);
  };

  return (
    <header className="sticky top-0 z-50 border-b border-line bg-bg/75 backdrop-blur-xl">
      <div className="mx-auto flex h-16 w-full max-w-7xl items-center gap-3 px-4 sm:px-6">
        <Link to="/" className="group flex shrink-0 items-center gap-2.5" aria-label="Petit HUB — на главную">
          <span className="relative grid h-10 w-10 place-items-center overflow-hidden rounded-2xl bg-gradient-to-br from-[#7f9dff] via-[#8b6cff] to-[#ff77c2] text-lg shadow-lg shadow-primary/30 transition-transform group-hover:scale-105 group-hover:rotate-3">
            <span className="absolute -right-1 -top-1 h-3 w-3 rounded-full bg-accent/90" />
            <span aria-hidden>🪐</span>
          </span>
          <span className="leading-none">
            <span className="block font-display text-[15px] font-bold tracking-tight">Petit HUB</span>
            <span className="mt-1 block text-[10px] font-bold uppercase tracking-[0.16em] text-muted">Petit Planet</span>
          </span>
        </Link>

        <nav ref={wrapRef} className="ml-2 hidden flex-1 items-center gap-0.5 lg:flex" aria-label="Основная навигация">
          {navGroups.map((g) => {
            const isOpen = open === g.label;
            const active = location.pathname === g.to || g.links.some((l) => location.pathname === l.to || (l.to !== "/" && location.pathname.startsWith(l.to + "/")));
            const a = accent(g.accent);
            return (
              <div key={g.label} className="relative" onMouseEnter={() => hoverOpen(g.label)} onMouseLeave={hoverClose}>
                <button
                  type="button"
                  onClick={() => setOpen(isOpen ? null : g.label)}
                  aria-expanded={isOpen}
                  className={cn(
                    "flex items-center gap-1 rounded-xl px-3 py-2 text-[13px] font-bold transition-colors",
                    isOpen || active ? "bg-white/8 text-fg" : "text-muted hover:bg-white/5 hover:text-fg"
                  )}
                >
                  {g.label}
                  <ChevronDown className={cn("h-3.5 w-3.5 opacity-70 transition-transform", isOpen && "rotate-180")} />
                </button>
                {isOpen && (
                  <div
                    className={cn(
                      "absolute left-1/2 top-full z-50 -translate-x-1/2 pt-2",
                      g.links.length > 4 ? "w-[560px]" : "w-[340px]"
                    )}
                  >
                    <div className="fade-up overflow-hidden rounded-2xl border border-line bg-bg-soft/95 p-2 shadow-2xl shadow-black/40 backdrop-blur-2xl">
                      <div className={cn("grid gap-1", g.links.length > 4 ? "grid-cols-2" : "grid-cols-1")}>
                        {g.links.map((l) => (
                          <Link
                            key={l.to}
                            to={l.to}
                            className="group flex items-start gap-3 rounded-xl p-2.5 transition-colors hover:bg-white/6"
                          >
                            <span className={cn("grid h-9 w-9 shrink-0 place-items-center rounded-xl border p-1.5", a.bg, a.border)}>
                              <img src={l.icon} alt="" className="h-full w-full object-contain" loading="lazy" />
                            </span>
                            <span className="min-w-0">
                              <span className="block text-[13px] font-bold leading-tight text-fg">{l.label}</span>
                              {l.desc && <span className="mt-0.5 block text-[11px] leading-snug text-muted">{l.desc}</span>}
                            </span>
                          </Link>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </nav>

        <div className="ml-auto flex items-center gap-1.5">
          <button
            type="button"
            onClick={onOpenSearch}
            className="flex h-10 items-center gap-2 rounded-xl border border-line bg-surface px-3 text-[13px] font-semibold text-muted transition-colors hover:border-line-strong hover:text-fg"
            aria-label="Поиск по сайту"
          >
            <Search className="h-4 w-4" />
            <span className="hidden xl:inline">Поиск…</span>
            <kbd className="hidden rounded-md border border-line bg-white/5 px-1.5 py-0.5 text-[10px] font-bold xl:inline">Ctrl K</kbd>
          </button>
          <button
            type="button"
            onClick={onToggleTheme}
            className="grid h-10 w-10 place-items-center rounded-xl border border-line bg-surface text-muted transition-colors hover:border-line-strong hover:text-fg"
            aria-label={theme === "dark" ? "Включить светлую тему" : "Включить тёмную тему"}
            title={theme === "dark" ? "Светлая тема" : "Тёмная тема"}
          >
            {theme === "dark" ? <Sun className="h-4.5 w-4.5" /> : <Moon className="h-4.5 w-4.5" />}
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="grid h-10 w-10 place-items-center rounded-xl border border-line bg-surface text-fg lg:hidden"
            aria-label={mobileOpen ? "Закрыть меню" : "Открыть меню"}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-x-0 bottom-0 top-16 z-40 overflow-y-auto border-t border-line bg-bg/97 backdrop-blur-2xl lg:hidden">
          <div className="mx-auto max-w-3xl px-4 py-5">
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onOpenSearch();
              }}
              className="mb-4 flex w-full items-center gap-2 rounded-2xl border border-line bg-surface px-4 py-3 text-sm font-semibold text-muted"
            >
              <Search className="h-4 w-4" /> Поиск по сайту…
            </button>
            <div className="space-y-2">
              {navGroups.map((g) => {
                const isOpen = mobileGroup === g.label;
                return (
                  <div key={g.label} className="overflow-hidden rounded-2xl border border-line bg-surface">
                    <button
                      type="button"
                      onClick={() => setMobileGroup(isOpen ? null : g.label)}
                      className="flex w-full items-center justify-between px-4 py-3 text-left text-sm font-bold"
                      aria-expanded={isOpen}
                    >
                      <span className="flex items-center gap-3">
                        <img src={g.icon} alt="" className="h-7 w-7 rounded-lg object-contain" loading="lazy" />
                        {g.label}
                      </span>
                      <ChevronDown className={cn("h-4 w-4 text-muted transition-transform", isOpen && "rotate-180")} />
                    </button>
                    {isOpen && (
                      <div className="grid grid-cols-2 gap-1 border-t border-line p-2">
                        {g.links.map((l) => (
                          <Link
                            key={l.to}
                            to={l.to}
                            className="flex items-center gap-2 rounded-xl px-2.5 py-2 text-[13px] font-semibold text-muted transition-colors hover:bg-white/6 hover:text-fg"
                          >
                            <img src={l.icon} alt="" className="h-6 w-6 shrink-0 rounded-md object-contain" loading="lazy" />
                            <span className="leading-tight">{l.label}</span>
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
            <div className="mt-5 flex gap-2">
              <Link to="/interactive-map" className="btn btn-primary flex-1" onClick={() => setMobileOpen(false)}>
                Интерактивная карта
              </Link>
              <Link to="/tools" className="btn flex-1" onClick={() => setMobileOpen(false)}>
                Все инструменты
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
