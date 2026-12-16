import { Link } from "react-router-dom";
import { Send, MessageCircle, Heart, ExternalLink } from "lucide-react";
import { footerColumns } from "../lib/nav";

const socials = [
  { label: "Telegram", href: "https://t.me/PETITHUB_RU", icon: Send },
  { label: "VK", href: "https://vk.com/petit.planet", icon: MessageCircle },
  { label: "Boosty", href: "https://boosty.to/petithub", icon: Heart },
];

export default function Footer() {
  return (
    <footer className="relative mt-20 border-t border-line bg-bg-soft/60 backdrop-blur-xl">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6">
        {/* CTA band */}
        <div className="relative -mt-10 overflow-hidden rounded-[28px] border border-line bg-gradient-to-br from-[#1a2350] via-[#141b3c] to-[#221640] p-6 shadow-2xl shadow-black/30 sm:p-8">
          <div className="pointer-events-none absolute -right-10 -top-16 h-48 w-48 rounded-full bg-[#7f9dff]/30 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-20 left-1/3 h-44 w-44 rounded-full bg-[#ff77c2]/20 blur-3xl" />
          <div className="relative flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
            <div>
              <h2 className="font-display text-xl font-bold text-white sm:text-2xl">Будь в курсе жизни Petit Planet</h2>
              <p className="mt-2 max-w-xl text-sm leading-relaxed text-white/70">
                Новости, гайды, промокоды и обновления базы знаний — в нашем Telegram-канале и сообществе. Присоединяйся!
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {socials.map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-2xl border border-white/15 bg-white/8 px-4 py-2.5 text-sm font-bold text-white transition-colors hover:bg-white/16"
                >
                  <s.icon className="h-4 w-4" />
                  {s.label}
                  <ExternalLink className="h-3 w-3 opacity-60" />
                </a>
              ))}
            </div>
          </div>
        </div>

        {/* columns */}
        <div className="grid gap-10 py-12 md:grid-cols-2 lg:grid-cols-[1.3fr_repeat(4,minmax(0,1fr))]">
          <div>
            <Link to="/" className="inline-flex items-center gap-2.5">
              <span className="relative grid h-10 w-10 place-items-center overflow-hidden rounded-2xl bg-gradient-to-br from-[#7f9dff] via-[#8b6cff] to-[#ff77c2] text-lg shadow-lg shadow-primary/30">
                <span aria-hidden>🪐</span>
              </span>
              <span className="leading-none">
                <span className="block font-display text-[15px] font-bold">Petit HUB</span>
                <span className="mt-1 block text-[10px] font-bold uppercase tracking-[0.16em] text-muted">Petit Planet</span>
              </span>
            </Link>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-muted">
              Фанатская база знаний по игре Petit Planet: гайды, интерактивная карта, чек-листы, трекеры коллекций и
              сообщество игроков.
            </p>
            <div className="mt-5 flex gap-2">
              {socials.map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={s.label}
                  title={s.label}
                  className="grid h-10 w-10 place-items-center rounded-xl border border-line bg-surface text-muted transition-colors hover:border-line-strong hover:text-fg"
                >
                  <s.icon className="h-4 w-4" />
                </a>
              ))}
            </div>
          </div>

          {footerColumns.map((col) => (
            <div key={col.title}>
              <h3 className="mb-3.5 text-[11px] font-extrabold uppercase tracking-[0.16em] text-muted">{col.title}</h3>
              <ul className="space-y-2.5">
                {col.links.map((l) => (
                  <li key={l.to + l.label}>
                    <Link to={l.to} className="text-sm font-semibold text-fg/85 transition-colors hover:text-primary">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="flex flex-col gap-3 border-t border-line py-6 text-[12.5px] text-muted md:flex-row md:items-center md:justify-between">
          <p>© {new Date().getFullYear()} Petit HUB · Фанатский сайт, не связан с HoYoverse / miHoYo.</p>
          <div className="flex flex-wrap gap-x-4 gap-y-1.5">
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
