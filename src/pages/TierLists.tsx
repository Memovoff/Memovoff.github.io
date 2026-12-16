import { Link } from "react-router-dom";
import { ArrowRight, Sparkles, Star, Trophy } from "lucide-react";
import { tierPopular } from "../lib/data/tiers";
import { PageHeader } from "../components/ui";

const U = "https://petithub.ru/wp-content/uploads";

export default function TierLists() {
  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6 sm:py-10">
      <PageHeader
        eyebrow="Рейтинги"
        title="Тир-листы соседей Petit Planet"
        description="Два взгляда на соседей: кого игроки любят больше всего и кто приносит больше пользы в игре. Выбирайте, на что ориентироваться при выборе любимчиков."
      />

      <div className="grid gap-5 md:grid-cols-2">
        <Link to="/tier-list-popular" className="card card-hover group relative overflow-hidden p-6 sm:p-8">
          <div className="pointer-events-none absolute -right-12 -top-12 h-44 w-44 rounded-full bg-[#f5b942]/25 blur-3xl" />
          <div className="relative flex items-center justify-between">
            <span className="grid h-14 w-14 place-items-center rounded-2xl border border-[#f5b942]/35 bg-[#f5b942]/15">
              <img src={`${U}/2026/07/tier-list-popular-icon.webp`} alt="" className="h-10 w-10 object-contain" />
            </span>
            <Trophy className="h-6 w-6 text-[#ffd27a]" />
          </div>
          <h2 className="relative mt-6 font-display text-2xl font-bold">Топ по популярности</h2>
          <p className="relative mt-2.5 text-sm leading-relaxed text-muted">
            Рейтинг симпатий игроков по голосам: от всеобщих любимцев до соседей, которых выбирают реже.
          </p>
          <div className="relative mt-5 flex items-center gap-2 text-[13px] font-bold text-primary">
            Смотреть рейтинг <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
          </div>
          <div className="relative mt-6 flex items-center gap-2 border-t border-line pt-4 text-[12.5px] font-semibold text-muted">
            <Star className="h-3.5 w-3.5 text-accent" /> {tierPopular.length} соседей · {tierPopular.reduce((s, n) => s + n.votes, 0)} голосов
          </div>
        </Link>

        <Link to="/tier-list-utility" className="card card-hover group relative overflow-hidden p-6 sm:p-8">
          <div className="pointer-events-none absolute -right-12 -top-12 h-44 w-44 rounded-full bg-[#4cb8ff]/25 blur-3xl" />
          <div className="relative flex items-center justify-between">
            <span className="grid h-14 w-14 place-items-center rounded-2xl border border-[#4cb8ff]/35 bg-[#4cb8ff]/15">
              <img src={`${U}/2026/10/star_anchor_icon.webp`} alt="" className="h-10 w-10 object-contain" />
            </span>
            <Sparkles className="h-6 w-6 text-[#7fd6ff]" />
          </div>
          <h2 className="relative mt-6 font-display text-2xl font-bold">Топ по полезности</h2>
          <p className="relative mt-2.5 text-sm leading-relaxed text-muted">
            Распределение соседей по тирам полезности: чьи способности и бонусы сильнее всего помогают в игре.
          </p>
          <div className="relative mt-5 flex items-center gap-2 text-[13px] font-bold text-primary">
            Смотреть тиры <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
          </div>
          <div className="relative mt-6 flex items-center gap-2 border-t border-line pt-4 text-[12.5px] font-semibold text-muted">
            <Sparkles className="h-3.5 w-3.5 text-sky" /> От T0 до T3 — от лучших к ситуативным
          </div>
        </Link>
      </div>
    </div>
  );
}
