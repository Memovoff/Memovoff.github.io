import { Link } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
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

const U = "/media";

const features = [
  {
    to: "/interactive-map",
    title: "Интерактивная карта",
    desc: "Три зоны Астровояжа, 36 островков, существа, коллекции, звёзды и решения загадок — с отметками прогресса.",
    img: `${U}/2026/11/imastro.webp`,
    tone: "sky",
    tag: "36 островков",
  },
  {
    to: "/neighbors",
    title: "Соседи",
    desc: "Все 17 персонажей: способности, подарки, истории и дни рождения.",
    img: `${U}/2026/03/Isaki_Icon.webp`,
    tone: "teal",
    tag: "17 персонажей",
  },
  {
    to: "/tier-lists",
    title: "Тир-листы",
    desc: "Рейтинг популярности и полезности соседей.",
    img: `${U}/2026/07/tier-list-popular-icon.webp`,
    tone: "amber",
    tag: "2 рейтинга",
  },
  {
    to: "/collections",
    title: "Коллекции и трекеры",
    desc: "Мебель, одежда, посевы, цветы, существа и рецепты с прогрессом сбора.",
    img: `${U}/2026/09/storage-cabinets-007.webp`,
    tone: "pink",
    tag: `${collectionList.length} коллекций`,
  },
  {
    to: "/promocodes",
    title: "Промокоды",
    desc: "Действующие коды с наградами и таймерами истечения.",
    img: `${U}/2026/05/serendipity_gift_box_icon.webp`,
    tone: "violet",
    tag: "Актуальные коды",
  },
  {
    to: "/neighbor-gifts",
    title: "Подарки соседям",
    desc: "Что любят, что не любят и ежедневный трекер подарков.",
    img: `${U}/2026/06/bazaar_headwear_gift_box_icon.webp`,
    tone: "orange",
    tag: `${gifts.length} соседей`,
  },
];

const trackers = [
  {
    to: "/interactive-map",
    icon: MapIcon,
    title: "Интерактивная карта",
    desc: "Отмечайте найденные коллекции на 36 островках и смотрите решения загадок.",
    tone: "sky",
  },
  {
    to: "/checklist",
    icon: CheckCircle2,
    title: "Чек-лист соседей",
    desc: "Отслеживайте доверие до 8 уровня, избранных соседей и прогресс сбора.",
    tone: "violet",
  },
  {
    to: "/daily-checklist",
    icon: CalendarHeart,
    title: "Ежедневный чек-лист",
    desc: "Ежедневные задачи в игре и на сайте с таймером сброса в 08:00 МСК.",
    tone: "mint",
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
    { icon: Users, value: neighbors.length, label: "соседей в справочнике", to: "/neighbors" },
    { icon: Layers, value: totalCollectionItems.toLocaleString("ru-RU"), label: "предметов в коллекциях", to: "/collections" },
    { icon: BookOpen, value: posts.length, label: "статей и гайдов", to: "/articles" },
    { icon: Ticket, value: activePromos.length, label: "активных промокодов", to: "/promocodes" },
  ];

  return (
    <div className="w-full">
      {/* ---------- HERO ---------- */}
      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute left-1/2 top-[-260px] -z-10 h-[620px] w-[1100px] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,color-mix(in_srgb,var(--primary)_16%,transparent),transparent_72%)]" />
        <div className="mx-auto w-full max-w-7xl px-4 pb-6 pt-14 sm:px-6 sm:pt-20 lg:pt-24">
          <div className="fade-up mx-auto max-w-4xl text-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-3.5 py-1.5 text-[12px] font-semibold text-muted shadow-[var(--shadow-card)]">
              <span className="h-1.5 w-1.5 rounded-full bg-primary" />
              Планетарий · гид по Petit Planet
            </span>
            <h1 className="mt-6 text-balance font-display text-[40px] font-extrabold leading-[1.02] tracking-[-0.045em] sm:text-6xl lg:text-[82px]">
              Всё о Petit Planet.
              <br />
              <span className="text-primary">Спокойно и по делу.</span>
            </h1>
            <p className="mx-auto mt-6 max-w-2xl text-balance text-[16px] leading-relaxed text-muted sm:text-[19px]">
              Интерактивная карта, гайды, трекеры коллекций, подарки и дни рождения соседей, тир-листы и промокоды —
              собрано в одном аккуратном месте.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-2.5">
              <Link to="/interactive-map" className="btn btn-primary !px-6 !py-3 !text-[15px]">
                <MapIcon className="h-4 w-4" />
                Открыть карту
              </Link>
              <Link to="/articles" className="btn !px-6 !py-3 !text-[15px]">
                <BookOpen className="h-4 w-4" />
                Читать гайды
              </Link>
              <Link to="/tools" className="btn-ghost btn !py-3 !text-[15px]">
                Все инструменты
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          {/* Showcase */}
          <div className="fade-up relative mx-auto mt-14 max-w-5xl sm:mt-16" style={{ animationDelay: "0.12s" }}>
            <div className="card relative overflow-hidden rounded-[36px] px-5 pb-10 pt-8 sm:px-10 sm:pb-12 sm:pt-10">
              <div className="pointer-events-none absolute inset-x-0 top-0 h-full bg-[radial-gradient(70%_60%_at_50%_0%,color-mix(in_srgb,var(--primary)_13%,transparent),transparent_70%)]" />
              <div className="orbit-rings left-1/2 top-1/2 h-[340px] w-[620px] -translate-x-1/2 -translate-y-1/2 sm:h-[440px] sm:w-[800px]" />
              <div className="orbit-rings left-1/2 top-1/2 h-[470px] w-[860px] -translate-x-1/2 -translate-y-1/2 opacity-60 sm:h-[600px] sm:w-[1120px]" />

              <div className="relative grid items-center gap-8 md:grid-cols-[1fr_1.05fr] md:gap-4">
                <div className="relative z-10 text-center md:text-left">
                  <div className="eyebrow justify-center md:justify-start">
                    <Star className="h-3.5 w-3.5" />
                    Сосед дня
                  </div>
                  <h2 className="mt-2.5 font-display text-4xl font-extrabold tracking-[-0.04em] sm:text-5xl">
                    {heroNeighbor?.name}
                  </h2>
                  <p className="mt-2 text-[15px] font-medium text-muted">{heroNeighbor?.role || "Сосед по галактике"}</p>
                  <p className="mx-auto mt-4 max-w-sm text-[14.5px] leading-relaxed text-muted md:mx-0">
                    Характер, любимые подарки, способности и история — всё, что стоит знать перед следующей встречей.
                  </p>
                  <div className="mt-6 flex flex-wrap justify-center gap-2 md:justify-start">
                    <Link to={`/neighbors/${heroNeighbor?.slug}`} className="btn btn-primary">
                      Открыть профиль
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                    <Link to="/neighbor-gifts" className="btn">
                      <Gift className="h-4 w-4" />
                      Что подарить
                    </Link>
                  </div>
                </div>

                <div className="relative mx-auto aspect-[5/4] w-full max-w-[440px]">
                  <div className="pointer-events-none absolute inset-[12%] rounded-full bg-primary/20 blur-3xl" />
                  {heroNeighbor?.splash ? (
                    <img
                      src={heroNeighbor.splash}
                      alt={heroNeighbor.name}
                      className="floaty relative h-full w-full object-contain object-bottom drop-shadow-[0_26px_36px_color-mix(in_srgb,var(--primary)_28%,transparent)]"
                      loading="eager"
                    />
                  ) : (
                    <SmartImage
                      src={heroNeighbor?.icon}
                      alt={heroNeighbor?.name || ""}
                      className="relative h-full w-full bg-transparent"
                      imgClassName="object-contain p-6"
                      eager
                    />
                  )}
                </div>
              </div>
            </div>

            {/* floating info cards */}
            <div
              className="card floaty absolute -left-4 top-10 hidden w-[186px] rounded-[22px] p-3.5 lg:block xl:-left-14"
              style={{ animationDelay: "-2s" }}
            >
              <div className="flex items-center gap-2 text-[10.5px] font-bold uppercase tracking-[0.12em] text-muted">
                <Trophy className="h-3.5 w-3.5 text-amber" />
                Топ голосов
              </div>
              <div className="mt-2.5 flex items-center gap-2.5">
                <img src={topThree[0]?.icon} alt="" className="h-9 w-9 rounded-full border border-line bg-surface-2 object-cover" />
                <div className="min-w-0">
                  <div className="truncate text-[13.5px] font-bold leading-none">{topThree[0]?.name}</div>
                  <div className="mt-1.5 text-[11.5px] font-medium text-muted">{topThree[0]?.votes} голосов</div>
                </div>
              </div>
            </div>

            <div
              className="card floaty absolute -right-4 bottom-8 hidden w-[190px] rounded-[22px] p-3.5 lg:block xl:-right-14"
              style={{ animationDelay: "-4s" }}
            >
              <div className="flex items-center gap-2 text-[10.5px] font-bold uppercase tracking-[0.12em] text-muted">
                <Gift className="h-3.5 w-3.5 text-pink" />
                Подарки
              </div>
              <div className="mt-2 text-[15px] font-bold leading-none">{gifts.length} соседей</div>
              <div className="mt-1.5 text-[11.5px] leading-snug text-muted">с подсказками, что дарить</div>
            </div>
          </div>

          {/* Stats */}
          <div className="mx-auto mt-10 grid max-w-5xl grid-cols-2 gap-px overflow-hidden rounded-[26px] border border-line bg-line sm:grid-cols-4">
            {stats.map((s) => (
              <Link
                key={s.label}
                to={s.to}
                className="group flex flex-col gap-2 bg-bg-soft/70 p-5 backdrop-blur-md transition-colors hover:bg-bg-soft"
              >
                <s.icon className="h-4 w-4 text-primary" />
                <div className="font-display text-[28px] font-extrabold leading-none tracking-[-0.03em]">{s.value}</div>
                <div className="text-[12.5px] font-medium leading-snug text-muted transition-colors group-hover:text-fg">
                  {s.label}
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- FEATURES ---------- */}
      <section className="mx-auto mt-20 w-full max-w-7xl px-4 sm:mt-28 sm:px-6">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl">
            <div className="eyebrow">Разделы</div>
            <h2 className="mt-2 font-display text-3xl font-extrabold tracking-[-0.035em] sm:text-[44px] sm:leading-[1.05]">
              Всё о Petit Planet в одном месте
            </h2>
          </div>
          <Link to="/tools" className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-primary hover:opacity-80">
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
                className="card card-hover group relative flex flex-col overflow-hidden p-6 sm:p-7"
              >
                <div className={cn("pointer-events-none absolute -right-10 -top-12 h-40 w-40 rounded-full bg-gradient-to-br blur-3xl", a.glow, "to-transparent")} />
                <div className="relative flex items-start justify-between gap-4">
                  <div className={cn("grid h-16 w-16 place-items-center rounded-[20px] border p-3", a.bg, a.border)}>
                    <img src={f.img} alt="" className="h-full w-full object-contain" loading="lazy" />
                  </div>
                  <span className="grid h-9 w-9 place-items-center rounded-full border border-line bg-surface text-muted transition-all duration-200 group-hover:border-primary group-hover:bg-primary group-hover:text-on-primary">
                    <ArrowUpRight className="h-4 w-4" />
                  </span>
                </div>
                <h3 className="relative mt-6 font-display text-[21px] font-bold tracking-[-0.02em]">{f.title}</h3>
                <p className="relative mt-2 text-[14px] leading-relaxed text-muted">{f.desc}</p>
                <div className="relative mt-5 flex-1" />
                <span className={cn("relative inline-flex w-fit items-center rounded-full border px-2.5 py-0.5 text-[11px] font-bold", a.bg, a.border, a.text)}>
                  {f.tag}
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* ---------- LATEST ARTICLES + SIDEBAR ---------- */}
      <section className="mx-auto mt-20 grid w-full max-w-7xl gap-8 px-4 sm:mt-28 sm:px-6 lg:grid-cols-[1fr_340px]">
        <div>
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <div className="eyebrow">Свежее</div>
              <h2 className="mt-2 font-display text-3xl font-extrabold tracking-[-0.035em] sm:text-[44px] sm:leading-[1.05]">
                Последние статьи и гайды
              </h2>
            </div>
            <Link to="/articles" className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-primary hover:opacity-80">
              Все статьи <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {latest.map((p) => (
              <PostCard key={p.id} post={p} />
            ))}
          </div>
        </div>

        <aside className="space-y-4">
          {/* promos */}
          <div className="card p-5">
            <div className="flex items-center justify-between gap-2">
              <h3 className="flex items-center gap-2 font-display text-[16px] font-bold">
                <span className="grid h-8 w-8 place-items-center rounded-full bg-amber/12 text-amber">
                  <Ticket className="h-4 w-4" />
                </span>
                Промокоды
              </h3>
              <Link to="/promocodes" className="text-[12px] font-semibold text-primary hover:opacity-80">
                Все
              </Link>
            </div>
            <div className="mt-3.5 space-y-2">
              {activePromos.slice(0, 3).map((p) => (
                <Link
                  key={p.code}
                  to="/promocodes"
                  className="flex items-center gap-3 rounded-2xl border border-line bg-surface-3 p-2.5 transition-colors hover:border-line-strong hover:bg-surface-2"
                >
                  <div className="grid h-10 w-10 shrink-0 place-items-center overflow-hidden rounded-xl border border-line bg-surface-2">
                    {p.rewards[0]?.img ? (
                      <img src={p.rewards[0].img} alt="" className="h-full w-full object-cover" loading="lazy" />
                    ) : (
                      <Ticket className="h-4 w-4 text-muted" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="truncate font-mono text-[12.5px] font-bold tracking-wide text-primary">{p.code}</div>
                    <div className="truncate text-[11.5px] text-muted">{p.rewards[0]?.name}</div>
                  </div>
                  <span className="inline-flex shrink-0 items-center gap-1 text-[11px] font-semibold text-muted">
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
              <h3 className="flex items-center gap-2 font-display text-[16px] font-bold">
                <span className="grid h-8 w-8 place-items-center rounded-full bg-iris/12 text-iris">
                  <Trophy className="h-4 w-4" />
                </span>
                Топ популярности
              </h3>
              <Link to="/tier-list-popular" className="text-[12px] font-semibold text-primary hover:opacity-80">
                Тир-лист
              </Link>
            </div>
            <div className="mt-4 space-y-3.5">
              {topThree.map((n, i) => (
                <Link key={n.name} to={`/neighbors/${n.slug}`} className="group flex items-center gap-3">
                  <span className="w-4 font-display text-[13px] font-bold text-muted">{i + 1}</span>
                  <img src={n.icon} alt="" className="h-10 w-10 rounded-full border border-line bg-surface-2 object-cover" loading="lazy" />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="truncate text-[13.5px] font-semibold transition-colors group-hover:text-primary">{n.name}</span>
                      <span className="text-[12px] font-semibold tabular-nums text-muted">{n.votes}</span>
                    </div>
                    <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-fg/8">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-iris to-primary"
                        style={{ width: `${Math.round((n.votes / maxVotes) * 100)}%` }}
                      />
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>

          {/* updates */}
          <div className="card p-5">
            <div className="flex items-center justify-between gap-2">
              <h3 className="flex items-center gap-2 font-display text-[16px] font-bold">
                <span className="grid h-8 w-8 place-items-center rounded-full bg-ok/12 text-ok">
                  <Clock className="h-4 w-4" />
                </span>
                Обновления
              </h3>
              <Link to="/updates" className="text-[12px] font-semibold text-primary hover:opacity-80">
                Все
              </Link>
            </div>
            <div className="mt-3 space-y-1">
              {updates.slice(0, 4).map((u) => {
                const slug = u.href.replace(/\/$/, "").split("/").pop() || "";
                const hasPost = posts.some((p) => p.slug === slug);
                return (
                  <Link
                    key={u.version}
                    to={hasPost ? `/articles/${slug}` : "/updates"}
                    className="flex items-center gap-3 rounded-xl px-2 py-2 transition-colors hover:bg-fg/5"
                  >
                    <span className="rounded-lg border border-primary/25 bg-primary/10 px-2 py-0.5 font-mono text-[11px] font-bold text-primary">
                      {u.version}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[13px] font-semibold">{u.title}</span>
                      <span className="block text-[11px] text-muted">{formatDateRu(u.date)}</span>
                    </span>
                  </Link>
                );
              })}
            </div>
          </div>
        </aside>
      </section>

      {/* ---------- GALAXIES ---------- */}
      <section className="mx-auto mt-20 w-full max-w-7xl px-4 sm:mt-28 sm:px-6">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="eyebrow">Мир игры</div>
            <h2 className="mt-2 font-display text-3xl font-extrabold tracking-[-0.035em] sm:text-[44px] sm:leading-[1.05]">
              Галактики Petit Planet
            </h2>
          </div>
          <Link to="/galaxies" className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-primary hover:opacity-80">
            Подробнее о галактиках <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {galaxies.map((g) => {
            const a = accent(g.color);
            return (
              <Link key={g.slug} to={`/galaxies/${g.slug}`} className="card card-hover group relative overflow-hidden p-6">
                <div className={cn("pointer-events-none absolute -right-8 -top-10 h-36 w-36 rounded-full bg-gradient-to-br blur-3xl", a.glow, "to-transparent")} />
                <div className="relative flex items-center gap-3.5">
                  <img
                    src={g.icon}
                    alt=""
                    className="h-16 w-16 rounded-[18px] border border-line bg-surface-2 object-contain p-1.5"
                    loading="lazy"
                  />
                  <div>
                    <div className="font-display text-[21px] font-bold tracking-[-0.02em]">{g.title}</div>
                    <div className={cn("mt-0.5 text-[12.5px] font-semibold", a.text)}>
                      {g.neighbors.length} {g.neighbors.length === 1 ? "сосед" : g.neighbors.length < 5 ? "соседа" : "соседей"}
                    </div>
                  </div>
                </div>
                <div className="relative mt-5 flex flex-wrap gap-1.5">
                  {g.neighbors.slice(0, 5).map((slug) => {
                    const nb = neighbors.find((n) => n.slug === slug);
                    if (!nb) return null;
                    return (
                      <img
                        key={slug}
                        src={nb.icon}
                        alt={nb.name}
                        title={nb.name}
                        className="h-9 w-9 rounded-full border border-line bg-surface-2 object-cover"
                        loading="lazy"
                      />
                    );
                  })}
                </div>
                <div className="relative mt-5 inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-primary">
                  Открыть галактику <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* ---------- TRACKERS ---------- */}
      <section className="mx-auto mt-20 w-full max-w-7xl px-4 sm:mt-28 sm:px-6">
        <div className="mb-8 max-w-2xl">
          <div className="eyebrow">Трекеры</div>
          <h2 className="mt-2 font-display text-3xl font-extrabold tracking-[-0.035em] sm:text-[44px] sm:leading-[1.05]">
            Следите за прогрессом
          </h2>
          <p className="mt-3 text-[15px] leading-relaxed text-muted">
            Отметки сохраняются в браузере — возвращайтесь, когда захотите продолжить.
          </p>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {trackers.map((t) => {
            const a = accent(t.tone);
            return (
              <Link key={t.to} to={t.to} className="card card-hover group relative overflow-hidden p-7">
                <div className={cn("pointer-events-none absolute -bottom-12 -right-10 h-40 w-40 rounded-full bg-gradient-to-tr blur-3xl", a.glow, "to-transparent")} />
                <div className={cn("relative grid h-13 w-13 place-items-center rounded-[18px] border p-0", a.bg, a.border, a.text)} style={{ height: 52, width: 52 }}>
                  <t.icon className="h-5.5 w-5.5" />
                </div>
                <h3 className="relative mt-5 font-display text-[21px] font-bold tracking-[-0.02em]">{t.title}</h3>
                <p className="relative mt-2 text-[14px] leading-relaxed text-muted">{t.desc}</p>
                <div className="relative mt-5 inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-primary">
                  Открыть инструмент <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* ---------- CLOSING LINE ---------- */}
      <section className="mx-auto mt-20 w-full max-w-7xl px-4 sm:mt-28 sm:px-6">
        <div className="card relative overflow-hidden rounded-[36px] px-6 py-10 text-center sm:px-12 sm:py-14">
          <div className="pointer-events-none absolute inset-x-0 -top-24 mx-auto h-56 w-[560px] rounded-full bg-primary/15 blur-[90px]" />
          <Sparkles className="relative mx-auto h-5 w-5 text-primary" />
          <h2 className="relative mx-auto mt-4 max-w-2xl text-balance font-display text-3xl font-extrabold tracking-[-0.035em] sm:text-[40px] sm:leading-[1.08]">
            Меньше поисков — больше игры
          </h2>
          <p className="relative mx-auto mt-3 max-w-xl text-[15px] leading-relaxed text-muted">
            Начните с интерактивной карты или загляните в чек-лист соседей, чтобы ничего не упустить.
          </p>
          <div className="relative mt-7 flex flex-wrap justify-center gap-2.5">
            <Link to="/interactive-map" className="btn btn-primary !px-6 !py-3">
              <MapIcon className="h-4 w-4" />
              Интерактивная карта
            </Link>
            <Link to="/checklist" className="btn !px-6 !py-3">
              <CheckCircle2 className="h-4 w-4" />
              Чек-лист соседей
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
