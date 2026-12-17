import { Link } from "react-router-dom";
import { ArrowRight, Map as MapIcon, Search, Sparkles } from "lucide-react";
import { footerColumns } from "../lib/nav";
import { Brand } from "./Logo";

function FooterLink({ to, children }: { to: string; children: React.ReactNode }) {
  return (
    <Link to={to} className="text-[14px] font-medium text-muted transition-colors hover:text-fg">
      {children}
    </Link>
  );
}

export default function Footer() {
  return (
    <footer className="relative mt-24 border-t border-line bg-bg-soft/60">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6">
        {/* CTA band */}
        <div className="footer-cta -mt-14 p-7 sm:p-10">
          <div className="pointer-events-none absolute -right-16 -top-24 h-72 w-72 rounded-full border border-white/10" />
          <div className="pointer-events-none absolute -right-4 -top-10 h-44 w-44 rounded-full border border-white/10" />
          <div className="relative flex flex-col gap-7 md:flex-row md:items-center md:justify-between">
            <div>
              <div className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.16em] text-white/55">
                <Sparkles className="h-3.5 w-3.5" />
                Petit Planet
              </div>
              <h2 className="mt-2.5 max-w-xl font-display text-2xl font-bold leading-tight tracking-[-0.03em] text-white sm:text-[34px]">
                Всё самое нужное о Petit Planet — в одном месте
              </h2>
              <p className="mt-3 max-w-xl text-[14.5px] leading-relaxed text-white/65">
                Интерактивная карта, трекеры коллекций, чек-листы, подарки и свежие гайды. Выбирайте, с чего начать.
              </p>
            </div>
            <div className="flex flex-col gap-2.5 sm:flex-row md:flex-col lg:flex-row">
              <Link to="/interactive-map" className="btn bg-white text-[#1d1d1f] hover:bg-white/90">
                <MapIcon className="h-4 w-4" />
                Открыть карту
              </Link>
              <Link to="/tools" className="btn border-fg/20 bg-fg/10 text-white hover:border-white/35 hover:bg-fg/15">
                Все инструменты
                <ArrowRight className="h-4 w-4" />
              </Link>
              <button
                type="button"
                onClick={() => window.dispatchEvent(new CustomEvent("ph:open-search"))}
                className="btn border-fg/20 bg-fg/10 text-white hover:border-white/35 hover:bg-fg/15"
              >
                <Search className="h-4 w-4" />
                Поиск
              </button>
            </div>
          </div>
        </div>

        {/* columns */}
        <div className="grid gap-10 py-14 md:grid-cols-2 lg:grid-cols-[1.35fr_repeat(4,minmax(0,1fr))]">
          <div>
            <Link to="/" className="inline-flex items-center">
              <Brand />
            </Link>
            <p className="mt-4 max-w-xs text-[14px] leading-relaxed text-muted">
              Справочник по игре Petit Planet: гайды, интерактивная карта, чек-листы, трекеры коллекций и подарки.
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              <Link to="/articles" className="chip transition-colors hover:border-line-strong hover:text-fg">
                Гайды
              </Link>
              <Link to="/collections" className="chip transition-colors hover:border-line-strong hover:text-fg">
                Коллекции
              </Link>
              <Link to="/neighbors" className="chip transition-colors hover:border-line-strong hover:text-fg">
                Соседи
              </Link>
            </div>
          </div>

          {footerColumns.map((col) => (
            <div key={col.title}>
              <h3 className="mb-4 text-[11px] font-bold uppercase tracking-[0.16em] text-muted">{col.title}</h3>
              <ul className="space-y-2.5">
                {col.links.map((l) => (
                  <li key={l.to + l.label}>
                    <FooterLink to={l.to}>{l.label}</FooterLink>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="flex flex-col gap-3 border-t border-line py-6 text-[12.5px] text-muted md:flex-row md:items-center md:justify-between">
          <p>© {new Date().getFullYear()} Планетарий · гид по Petit Planet</p>
          <div className="flex flex-wrap gap-x-5 gap-y-1.5">
            <Link to="/about" className="transition-colors hover:text-fg">О сайте</Link>
            <Link to="/contacts" className="transition-colors hover:text-fg">Контакты</Link>
            <Link to="/ad" className="transition-colors hover:text-fg">Реклама</Link>
            <Link to="/privacy-policy" className="transition-colors hover:text-fg">Конфиденциальность</Link>
            <Link to="/terms-of-service" className="transition-colors hover:text-fg">Соглашение</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
