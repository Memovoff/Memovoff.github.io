import { Link } from "react-router-dom";
import { ArrowRight, BookOpen, CalendarHeart, CheckCircle2, Compass, Gift, Layers, Ticket, Trophy } from "lucide-react";
import { collectionList, totalCollectionItems } from "../lib/data/collections";
import { collectionDescription } from "../lib/collectionText";
import { PageHeader } from "../components/ui";

const U = "https://petithub.ru/wp-content/uploads";

const tools = [
  {
    to: "/interactive-map",
    title: "Интерактивная карта Астровояжа",
    desc: "Все островки, места нахождения существ и коллекций, странствующие звёзды и решения загадок. Отмечайте найденное.",
    img: `${U}/2026/11/imastro.webp`,
    icon: Compass,
  },
  {
    to: "/checklist",
    title: "Чек-лист соседей",
    desc: "Отмечайте найденных соседей, отслеживайте уровень доверия до 8 и сохраняйте избранных персонажей.",
    img: `${U}/2026/08/4c9b0a6a-121e-4c6f-a940-7fe08d286e01.webp`,
    icon: CheckCircle2,
  },
  {
    to: "/daily-checklist",
    title: "Ежедневный чек-лист",
    desc: "Ежедневные задания в игре и на сайте с таймерами сброса. Прогресс сохраняется в браузере.",
    img: `${U}/2026/08/b108aa56-6d04-4fe7-951a-016e528da7cc.webp`,
    icon: CalendarHeart,
  },
  {
    to: "/neighbor-gifts",
    title: "Подарки соседям",
    desc: "Что любит, что просто нравится и что не стоит дарить. Ежедневный трекер отправленных подарков.",
    img: `${U}/2026/06/bazaar_headwear_gift_box_icon.webp`,
    icon: Gift,
  },
  {
    to: "/promocodes",
    title: "Промокоды",
    desc: "Действующие коды с наградами и таймерами до истечения срока.",
    img: `${U}/2026/05/serendipity_gift_box_icon.webp`,
    icon: Ticket,
  },
  {
    to: "/tier-lists",
    title: "Тир-листы соседей",
    desc: "Рейтинг популярности по голосам игроков и тиры полезности способностей.",
    img: `${U}/2026/07/tier-list-popular-icon.webp`,
    icon: Trophy,
  },
];

export default function Tools() {
  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 sm:py-10">
      <PageHeader
        eyebrow="Инструменты"
        title="Инструменты и трекеры Petit HUB"
        description="Всё, что помогает играть удобнее: интерактивная карта, чек-листы, трекеры коллекций, подарки и промокоды. Прогресс хранится локально в вашем браузере."
        icon={<img src={`${U}/2026/07/diy_bench_icon.webp`} alt="" className="h-full w-full object-contain" />}
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {tools.map((t) => (
          <Link key={t.to} to={t.to} className="card card-hover group relative overflow-hidden p-5">
            <div className="pointer-events-none absolute -right-10 -top-12 h-36 w-36 rounded-full bg-primary/20 blur-3xl" />
            <div className="relative flex items-start justify-between gap-3">
              <span className="grid h-14 w-14 place-items-center rounded-2xl border border-line bg-white/5 p-2">
                <img src={t.img} alt="" className="h-full w-full object-contain" loading="lazy" />
              </span>
              <t.icon className="h-5 w-5 text-primary" />
            </div>
            <h2 className="relative mt-4 font-display text-lg font-bold leading-snug transition-colors group-hover:text-primary">{t.title}</h2>
            <p className="relative mt-2 text-[13.5px] leading-relaxed text-muted">{t.desc}</p>
            <div className="relative mt-4 inline-flex items-center gap-1.5 text-[13px] font-bold text-primary">
              Открыть <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
            </div>
          </Link>
        ))}
      </div>

      <section className="mt-12">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <div className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-primary">Трекеры коллекций</div>
            <h2 className="mt-1.5 flex items-center gap-2 font-display text-2xl font-bold">
              <Layers className="h-5 w-5 text-primary" /> {totalCollectionItems.toLocaleString("ru-RU")} предметов в каталогах
            </h2>
          </div>
          <Link to="/collections" className="inline-flex items-center gap-1.5 text-sm font-bold text-primary hover:text-accent">
            Все коллекции <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {collectionList.map((c) => (
            <Link key={c.slug} to={`/${c.slug}`} className="card card-hover group flex flex-col p-5">
              <div className="flex items-center justify-between gap-2">
                <span className="grid h-12 w-12 place-items-center rounded-2xl border border-line bg-white/5 p-1.5">
                  <img src={c.icon} alt="" className="h-full w-full object-contain" loading="lazy" />
                </span>
                <span className="rounded-full border border-line bg-white/5 px-2.5 py-0.5 text-[11.5px] font-bold text-muted">{c.total}</span>
              </div>
              <h3 className="mt-3.5 font-display text-base font-bold group-hover:text-primary">{c.title}</h3>
              <p className="mt-1.5 flex-1 text-[12.5px] leading-relaxed text-muted line-clamp-2">{collectionDescription(c)}</p>
              <div className="mt-3 inline-flex items-center gap-1.5 text-[12.5px] font-bold text-primary">
                Открыть трекер <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="mt-12">
        <Link to="/articles" className="card card-hover group flex flex-col items-start justify-between gap-4 p-6 sm:flex-row sm:items-center">
          <div className="flex items-center gap-4">
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl border border-line bg-white/5 text-primary">
              <BookOpen className="h-5 w-5" />
            </span>
            <div>
              <h2 className="font-display text-lg font-bold group-hover:text-primary">Гайды и статьи</h2>
              <p className="mt-1 text-[13.5px] text-muted">Подробные руководства по механикам игры, обновлениям и событиям.</p>
            </div>
          </div>
          <ArrowRight className="h-5 w-5 shrink-0 text-primary transition-transform group-hover:translate-x-0.5" />
        </Link>
      </section>
    </div>
  );
}
