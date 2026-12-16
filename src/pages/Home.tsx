import { Link } from "react-router-dom";
import {
  ArrowRight,
  BookOpen,
  CalendarHeart,
  CheckCircle2,
  Clock,
  Gift,
  Layers,
  Map as MapIcon,
  Sparkles,
  Star,
  Ticket,
  Trophy,
  Users,
} from "lucide-react";
import { collectionList, totalCollectionItems } from "../lib/data/collections";
import { galaxies } from "../lib/data/galaxies";
import { gifts } from "../lib/data/gifts";
import { neighbors } from "../lib/data/neighbors";
import { posts } from "../lib/data/posts";
import { promos } from "../lib/data/promos";
import { tierPopular } from "../lib/data/tiers";
import { updates } from "../lib/data/updates";
import { accent, cn, formatDateRu, formatTimeLeft, useNow, usePageTitle } from "../lib/utils";
import PostCard from "../components/PostCard";
import SmartImage from "../components/SmartImage";

const U = "https://petithub.ru/wp-content/uploads";

const features = [
  {
    to: "/interactive-map",
    title: "Интерактивная карта",
    desc: "3 зоны Астровояжа, 36 островков, существа, коллекции, звёзды и решения загадок.",
    img: `${U}/2026/11/imastro.webp`,
    tone: "sky",
    wide: true,
  },
  {
    to: "/neighbors",
    title: "Соседи",
    desc: "Все 17 персонажей: способности, подарки, истории и дни рождения.",
    img: `${U}/2026/03/Isaki_Icon.webp`,
    tone: "teal",
  },
  {
    to: "/tier-lists",
    title: "Тир-листы",
    desc: "Рейтинг популярности и полезности соседей.",
    img: `${U}/2026/07/tier-list-popular-icon.webp`,
    tone: "amber",
  },
  {
    to: "/collections",
    title: "Коллекции и трекеры",
    desc: "Мебель, одежда, посевы, цветы, существа и рецепты с прогрессом.",
    img: `${U}/2026/09/storage-cabinets-007.webp`,
    tone: "pink",
  },
  {
    to: "/promocodes",
    title: "Промокоды",
    desc: "Действующие коды с наградами и таймерами истечения.",
    img: `${U}/2026/05/serendipity_gift_box_icon.webp`,
    tone: "violet",
  },
  {
    to: "/neighbor-gifts",
    title: "Подарки соседям",
    desc: "Что любят, что не любят и ежедневный трекер подарков.",
    img: `${U}/2026/06/bazaar_headwear_gift_box_icon.webp`,
    tone: "orange",
    wide: true,
  },
];

export default function Home() {
  usePageTitle();
  const now = useNow(30_000);
  const sortedPosts = [...posts].sort((a, b) => +new Date(b.date) - +new Date(a.date));
  const latest = sortedPosts.slice(0, 3);
  const activePromos = promos
    .filter((p) => !p.expired && new Date(p.expiry).getTime() > now)
    .sort((a, b) => +new Date(a.expiry) - +new Date(b.expiry));
  const heroNeighbor = neighbors.find((n) => n.slug === "manna") || neighbors[0];
  const topThree = tierPopular.slice(0, 3);
  const maxVotes = topThree[0]?.votes || 1;

  const stats = [
    { icon: Users, value: neighbors.length, label: "соседей в базе", to: "/neighbors" },
    { icon: Layers, value: totalCollectionItems.toLocaleString("ru-RU"), label: "предметов коллекций", to: "/collections" },
    { icon: BookOpen, value: posts.length, label: "статей и гайдов", to: "/articles" },
    { icon: Ticket, value: activePromos.length, label: "активных промокодов", to: "/promocodes" },
  ];

  return (
    <div className="mx-auto w-full max-w-7xl px-4 pb-6 pt-6 sm:px-6 sm:pt-10">
      {/* ---------- HERO ---------- */}
      <section className="card fade-up relative overflow-hidden p-6 sm:p-10 lg:p-12">
        <div className="pointer-events-none absolute -left-24 -top-24 h-80 w-80 rounded-full bg-primary/25 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-28 right-1/4 h-72 w-72 rounded-full bg-pink/15 blur-3xl" />
        <div className="pointer-events-none absolute right-0 top-0 h-72 w-72 rounded-full bg-mint/10 blur-3xl" />

        <div className="relative grid items-center gap-10 lg:grid-cols-[1.15fr_0.85fr]">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-line bg-white/5 px-3.5 py-1.5 text-[11.5px] font-extrabold uppercase tracking-[0.14em] text-muted">
              <Sparkles className="h-3.5 w-3.5 text-accent" />
              Фанатская база знаний Petit Planet
            </span>
            <h1 className="mt-5 text-balance font-display text-[32px] font-extrabold leading-[1.08] sm:text-5xl xl:text-[56px]">
              Твой звёздный гид по{" "}
              <span className="bg-gradient-to-r from-[#8fb0ff] via-[#b69cff] to-[#ff9bd2] bg-clip-text text-transparent">
                Petit Planet
              </span>
            </h1>
            <p className="mt-5 max-w-xl text-[15px] leading-relaxed text-muted sm:text-base">
              Гайды, интерактивная карта Астровояжа, трекеры коллекций, чек-листы соседей, подарки, тир-листы и
              актуальные промокоды — всё в одном месте, создано игроками для игроков.
            </p>
            <div className="mt-7 flex flex-wrap gap-2.5">
              <Link to="/interactive-map" className="btn btn-primary">
                <MapIcon className="h-4 w-4" />
                Открыть карту
              </Link>
              <Link to="/articles" className="btn">
                <BookOpen className="h-4 w-4" />
                Читать гайды
              </Link>
              <Link to="/neighbors" className="btn btn-ghost">
                Все соседи
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {stats.map((s) => (
                <Link
                  key={s.label}
                  to={s.to}
                  className="group rounded-2xl border border-line bg-white/[0.04] p-3.5 transition-colors hover:border-line-strong hover:bg-white/[0.07]"
                >
                  <s.icon className="h-4 w-4 text-primary" />
                  <div className="mt-2 font-display text-xl font-bold leading-none sm:text-2xl">{s.value}</div>
                  <div className="mt-1.5 text-[11.5px] font-semibold leading-tight text-muted">{s.label}</div>
                </Link>
              ))}
            </div>
          </div>

          {/* visual */}
          <div className="relative mx-auto w-full max-w-[420px]">
            <div className="pulse-glow absolute inset-6 rounded-full bg-gradient-to-tr from-[#7f9dff]/40 via-[#8b6cff]/25 to-[#ff77c2]/30 blur-3xl" />
            <div className="relative overflow-hidden rounded-[32px] border border-line bg-gradient-to-b from-[#1b2554]/80 via-[#141b3c]/60 to-[#1a1636]/80 p-4 shadow-2xl shadow-black/40">
              <div className="relative aspect-[4/5] overflow-hidden rounded-3xl bg-gradient-to-b from-white/[0.06] to-transparent">
                {heroNeighbor?.splash ? (
                  <img
                    src={heroNeighbor.splash}
                    alt={heroNeighbor.name}
                    className="floaty h-full w-full object-contain object-bottom drop-shadow-[0_20px_40px_rgba(91,124,255,0.45)]"
                    loading="eager"
                  />
                ) : (
                  <SmartImage src={heroNeighbor?.icon} alt={heroNeighbor?.name || ""} className="h-full w-full" imgClassName="object-contain p-10" eager />
                )}
                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#0b1026] to-transparent" />
                <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between gap-3 rounded-2xl border border-white/12 bg-black/35 px-4 py-3 backdrop-blur-xl">
                  <div className="min-w-0">
                    <div className="truncate font-display text-sm font-bold text-white">{heroNeighbor?.name}</div>
                    <div className="text-[11px] font-semibold text-white/60">{heroNeighbor?.role || "Сосед по галактике"}</div>
                  </div>
                  <Link to={`/neighbors/${heroNeighbor?.slug}`} className="rounded-xl bg-white/12 px-3 py-1.5 text-[12px] font-bold text-white transition-colors hover:bg-white/20">
                    Профиль
                  </Link>
                </div>
              </div>
            </div>

            <div className="floaty absolute -left-3 top-8 hidden rounded-2xl border border-line bg-bg-soft/90 px-3.5 py-2.5 shadow-xl backdrop-blur-xl sm:block" style={{ animationDelay: "-2s" }}>
              <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-muted">
                <Star className="h-3.5 w-3.5 text-accent" /> Топ голосов
              </div>
              <div className="mt-1.5 flex items-center gap-2">
                <img src={topThree[0]?.icon} alt="" className="h-7 w-7 rounded-full border border-line object-cover" />
                <div>
                  <div className="text-[13px] font-bold leading-none">{topThree[0]?.name}</div>
                  <div className="mt-1 text-[11px] font-semibold text-muted">{topThree[0]?.votes} голосов</div>
                </div>
              </div>
            </div>

            <div className="floaty absolute -right-2 bottom-14 hidden rounded-2xl border border-line bg-bg-soft/90 px-3.5 py-2.5 shadow-xl backdrop-blur-xl sm:block" style={{ animationDelay: "-4s" }}>
              <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-muted">
                <Gift className="h-3.5 w-3.5 text-pink" /> Подарки
              </div>
              <div className="mt-1 text-[13px] font-bold leading-none">{gifts.length} соседей</div>
              <div className="mt-1 text-[11px] font-semibold text-muted">с подсказками, что дарить</div>
            </div>
          </div>
        </div>
      </section>

      {/* ---------- FEATURES ---------- */}
      <section className="mt-14">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <div>
            <div className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-primary">Навигация по базе</div>
            <h2 className="mt-1.5 font-display text-2xl font-bold sm:text-3xl">Всё о Petit Planet в одном месте</h2>
          </div>
          <Link to="/tools" className="inline-flex items-center gap-1.5 text-sm font-bold text-primary hover:text-accent">
            Все инструменты <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((f) => {
            const a = accent(f.tone);
            return (
              <Link
                key={f.to}
                to={f.to}
                className={cn(
                  "card card-hover group relative overflow-hidden p-5 sm:p-6",
                  f.wide && "sm:col-span-2 lg:col-span-1"
                )}
              >
                <div className={cn("pointer-events-none absolute -right-8 -top-10 h-32 w-32 rounded-full bg-gradient-to-br blur-2xl", a.glow, "to-transparent")} />
                <div className="relative flex items-start justify-between gap-4">
                  <div className={cn("grid h-14 w-14 place-items-center rounded-2xl border p-2.5", a.bg, a.border)}>
                    <img src={f.img} alt="" className="h-full w-full object-contain" loading="lazy" />
                  </div>
                  <span className="grid h-9 w-9 place-items-center rounded-full border border-line bg-white/5 text-muted transition-all duration-200 group-hover:border-primary/50 group-hover:bg-primary/15 group-hover:text-fg">
                    <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:-rotate-45" />
                  </span>
                </div>
                <h3 className="relative mt-5 font-display text-lg font-bold">{f.title}</h3>
                <p className="relative mt-2 text-[13.5px] leading-relaxed text-muted">{f.desc}</p>
              </Link>
            );
          })}
        </div>
      </section>

      {/* ---------- LATEST ARTICLES + SIDEBAR ---------- */}
      <section className="mt-14 grid gap-6 lg:grid-cols-[1fr_340px]">
        <div>
          <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
            <div>
              <div className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-primary">Свежее</div>
              <h2 className="mt-1.5 font-display text-2xl font-bold sm:text-3xl">Последние статьи и гайды</h2>
            </div>
            <Link to="/articles" className="inline-flex items-center gap-1.5 text-sm font-bold text-primary hover:text-accent">
              Все статьи <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {latest.map((p) => (
              <PostCard key={p.id} post={p} />
            ))}
          </div>
        </div>

        <aside className="space-y-5">
          {/* promos */}
          <div className="card p-5">
            <div className="flex items-center justify-between gap-2">
              <h3 className="flex items-center gap-2 font-display text-base font-bold">
                <Ticket className="h-4.5 w-4.5 text-accent" /> Промокоды
              </h3>
              <Link to="/promocodes" className="text-[12px] font-bold text-primary hover:text-accent">
                Все
              </Link>
            </div>
            <div className="mt-3.5 space-y-2.5">
              {activePromos.slice(0, 3).map((p) => (
                <Link key={p.code} to="/promocodes" className="flex items-center gap-3 rounded-2xl border border-line bg-white/[0.03] p-3 transition-colors hover:border-line-strong">
                  <div className="grid h-10 w-10 shrink-0 place-items-center overflow-hidden rounded-xl border border-line bg-surface-2">
                    {p.rewards[0]?.img ? <img src={p.rewards[0].img} alt="" className="h-full w-full object-cover" loading="lazy" /> : <Ticket className="h-4 w-4 text-muted" />}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="truncate font-mono text-[13px] font-bold tracking-wide text-accent">{p.code}</div>
                    <div className="truncate text-[11.5px] text-muted">{p.rewards[0]?.name}</div>
                  </div>
                  <span className="inline-flex shrink-0 items-center gap-1 text-[11px] font-bold text-muted">
                    <Clock className="h-3 w-3" />
                    {formatTimeLeft(new Date(p.expiry).getTime() - now)}
                  </span>
                </Link>
              ))}
              {activePromos.length === 0 && <p className="text-sm text-muted">Сейчас активных промокодов нет.</p>}
            </div>
          </div>

          {/* top neighbors */}
          <div className="card p-5">
            <div className="flex items-center justify-between gap-2">
              <h3 className="flex items-center gap-2 font-display text-base font-bold">
                <Trophy className="h-4.5 w-4.5 text-accent" /> Топ популярности
              </h3>
              <Link to="/tier-list-popular" className="text-[12px] font-bold text-primary hover:text-accent">
                Тир-лист
              </Link>
            </div>
            <div className="mt-4 space-y-3.5">
              {topThree.map((n, i) => (
                <Link key={n.name} to={`/neighbors/${n.slug}`} className="group flex items-center gap-3">
                  <span className="w-4 font-display text-sm font-bold text-muted">{i + 1}</span>
                  <img src={n.icon} alt="" className="h-10 w-10 rounded-full border border-line object-cover" loading="lazy" />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="truncate text-sm font-bold transition-colors group-hover:text-primary">{n.name}</span>
                      <span className="text-[12px] font-bold text-muted">{n.votes}</span>
                    </div>
                    <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-white/8">
                      <div className="h-full rounded-full bg-gradient-to-r from-[#7f9dff] to-[#ff77c2]" style={{ width: `${Math.round((n.votes / maxVotes) * 100)}%` }} />
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>

          {/* updates */}
          <div className="card p-5">
            <div className="flex items-center justify-between gap-2">
              <h3 className="flex items-center gap-2 font-display text-base font-bold">
                <Clock className="h-4.5 w-4.5 text-mint" /> Обновления
              </h3>
              <Link to="/updates" className="text-[12px] font-bold text-primary hover:text-accent">
                Все
              </Link>
            </div>
            <div className="mt-3 space-y-2">
              {updates.slice(0, 4).map((u) => {
                const slug = u.href.replace(/\/$/, "").split("/").pop() || "";
                const hasPost = posts.some((p) => p.slug === slug);
                return (
                  <Link
                    key={u.version}
                    to={hasPost ? `/articles/${slug}` : "/updates"}
                    className="flex items-center gap-3 rounded-xl px-2 py-2 transition-colors hover:bg-white/5"
                  >
                    <span className="rounded-lg border border-line bg-primary/12 px-2 py-0.5 font-mono text-[11.5px] font-bold text-primary">{u.version}</span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[13px] font-bold">{u.title}</span>
                      <span className="block text-[11px] text-muted">{u.date}</span>
                    </span>
                  </Link>
                );
              })}
            </div>
          </div>
        </aside>
      </section>

      {/* ---------- GALAXIES ---------- */}
      <section className="mt-14">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <div>
            <div className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-primary">Мир игры</div>
            <h2 className="mt-1.5 font-display text-2xl font-bold sm:text-3xl">Галактики Petit Planet</h2>
          </div>
          <Link to="/galaxies" className="inline-flex items-center gap-1.5 text-sm font-bold text-primary hover:text-accent">
            Подробнее о галактиках <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {galaxies.map((g) => {
            const a = accent(g.color);
            return (
              <Link key={g.slug} to={`/galaxies/${g.slug}`} className="card card-hover group relative overflow-hidden p-5">
                <div className={cn("pointer-events-none absolute -right-6 -top-8 h-28 w-28 rounded-full bg-gradient-to-br blur-2xl", a.glow, "to-transparent")} />
                <div className="relative flex items-center gap-3">
                  <img src={g.icon} alt="" className="h-14 w-14 rounded-2xl border border-line bg-white/5 object-contain p-1" loading="lazy" />
                  <div>
                    <div className="font-display text-lg font-bold">{g.title}</div>
                    <div className={cn("text-[12px] font-bold", a.text)}>{g.neighbors.length} соседей</div>
                  </div>
                </div>
                <div className="relative mt-4 flex flex-wrap gap-1.5">
                  {g.neighbors.slice(0, 5).map((slug) => {
                    const nb = neighbors.find((n) => n.slug === slug);
                    if (!nb) return null;
                    return <img key={slug} src={nb.icon} alt={nb.name} title={nb.name} className="h-8 w-8 rounded-full border border-line bg-surface-2 object-cover" loading="lazy" />;
                  })}
                </div>
                <div className="relative mt-4 inline-flex items-center gap-1.5 text-[13px] font-bold text-primary">
                  Открыть галактику <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* ---------- TRACKERS CTA ---------- */}
      <section className="mt-14 grid gap-4 md:grid-cols-3">
        {[
          { to: "/interactive-map", icon: MapIcon, title: "Интерактивная карта", desc: "Отмечайте найденные коллекции на 36 островках и смотрите решения загадок.", tone: "sky" },
          { to: "/checklist", icon: CheckCircle2, title: "Чек-лист соседей", desc: "Отслеживайте доверие до 8 уровня, избранных соседей и прогресс сбора.", tone: "violet" },
          { to: "/daily-checklist", icon: CalendarHeart, title: "Ежедневный чек-лист", desc: "Ежедневные задачи в игре и на сайте с таймером сброса в 08:00 МСК.", tone: "mint" },
        ].map((t) => {
          const a = accent(t.tone);
          return (
            <Link key={t.to} to={t.to} className="card card-hover group relative overflow-hidden p-6">
              <div className={cn("pointer-events-none absolute -bottom-10 -right-8 h-32 w-32 rounded-full bg-gradient-to-tr blur-2xl", a.glow, "to-transparent")} />
              <div className={cn("relative grid h-12 w-12 place-items-center rounded-2xl border", a.bg, a.border, a.text)}>
                <t.icon className="h-5.5 w-5.5" />
              </div>
              <h3 className="relative mt-4 font-display text-lg font-bold">{t.title}</h3>
              <p className="relative mt-2 text-[13.5px] leading-relaxed text-muted">{t.desc}</p>
              <div className="relative mt-4 inline-flex items-center gap-1.5 text-[13px] font-bold text-primary">
                Открыть инструмент <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
              </div>
            </Link>
          );
        })}
      </section>
    </div>
  );
}
