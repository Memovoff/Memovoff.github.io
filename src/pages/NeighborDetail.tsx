import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, ArrowRight, CalendarDays, Gift, Globe2, Home, Sparkles, ThumbsDown, ThumbsUp, Heart } from "lucide-react";
import { galaxies } from "../lib/data/galaxies";
import { planetLabel } from "../lib/data/meta";
import { loadNeighborContent, neighborBySlug } from "../lib/data/neighbors";
import { cn, usePageTitle } from "../lib/utils";
import ContentHtml from "../components/ContentHtml";
import SmartImage from "../components/SmartImage";

const planetTone: Record<string, { chip: string; text: string; glow: string; grad: string }> = {
  hexia: { chip: "bg-[#8b6cff]/15 border-[#8b6cff]/40", text: "text-[#b7a6ff]", glow: "bg-[#8b6cff]/30", grad: "from-[#8b6cff]/30 via-[#8b6cff]/5 to-transparent" },
  taffe: { chip: "bg-[#4cb8ff]/15 border-[#4cb8ff]/40", text: "text-[#7fd6ff]", glow: "bg-[#4cb8ff]/30", grad: "from-[#4cb8ff]/30 via-[#4cb8ff]/5 to-transparent" },
  norvanya: { chip: "bg-[#2dd4bf]/15 border-[#2dd4bf]/40", text: "text-[#6ee7c8]", glow: "bg-[#2dd4bf]/30", grad: "from-[#2dd4bf]/30 via-[#2dd4bf]/5 to-transparent" },
  pashah: { chip: "bg-[#f5b942]/15 border-[#f5b942]/40", text: "text-[#ffd27a]", glow: "bg-[#f5b942]/30", grad: "from-[#f5b942]/30 via-[#f5b942]/5 to-transparent" },
  npc: { chip: "bg-[#8fa0c7]/15 border-[#8fa0c7]/40", text: "text-[#b7c3dd]", glow: "bg-[#8fa0c7]/25", grad: "from-[#8fa0c7]/25 via-[#8fa0c7]/5 to-transparent" },
};

export default function NeighborDetail() {
  const { slug = "" } = useParams();
  const n = neighborBySlug.get(slug);
  usePageTitle(n ? n.name : "Сосед не найден");
  const [content, setContent] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    setContent(null);
    if (n) {
      loadNeighborContent(n.slug).then((html) => {
        if (alive) setContent(html);
      });
    }
    return () => {
      alive = false;
    };
  }, [n]);

  if (!n) {
    return (
      <div className="mx-auto w-full max-w-3xl px-4 py-20 text-center sm:px-6">
        <div className="text-5xl">🛸</div>
        <h1 className="mt-4 font-display text-2xl font-bold">Сосед не найден</h1>
        <p className="mt-2 text-sm text-muted">Возможно, персонаж ещё не добавлен в базу или ссылка устарела.</p>
        <Link to="/neighbors" className="btn btn-primary mt-6">
          <ArrowLeft className="h-4 w-4" /> Все соседи
        </Link>
      </div>
    );
  }

  const t = planetTone[n.planet] || planetTone.npc;
  const galaxy = galaxies.find((g) => g.planet === n.planet);

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <Link to="/neighbors" className="mb-5 inline-flex items-center gap-1.5 text-[13px] font-bold text-muted transition-colors hover:text-fg">
        <ArrowLeft className="h-4 w-4" /> Все соседи
      </Link>

      {/* HERO */}
      <section className="card fade-up relative overflow-hidden p-6 sm:p-9">
        <div className={cn("pointer-events-none absolute inset-0 bg-gradient-to-br", t.grad)} />
        <div className={cn("pointer-events-none absolute -right-16 -top-20 h-72 w-72 rounded-full blur-3xl", t.glow)} />
        <div className="relative grid items-center gap-8 lg:grid-cols-[1.05fr_0.95fr]">
          <div>
            <div className="flex flex-wrap gap-2">
              <span className={cn("inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[12px] font-bold", t.chip, t.text)}>
                <span className="h-1.5 w-1.5 rounded-full bg-current" /> {planetLabel(n.planet)}
              </span>
              {n.isNew && (
                <span className="inline-flex items-center gap-1 rounded-full border border-[#f5b942]/45 bg-[#f5b942]/15 px-3 py-1 text-[12px] font-bold text-[#ffd27a]">
                  <Sparkles className="h-3.5 w-3.5" /> Новый сосед
                </span>
              )}
              {n.isNpc && <span className="rounded-full border border-line bg-white/5 px-3 py-1 text-[12px] font-bold text-muted">NPC</span>}
              {n.isLegendary && <span className="rounded-full border border-[#ff77c2]/45 bg-[#ff77c2]/15 px-3 py-1 text-[12px] font-bold text-[#ffa6d6]">Легендарный</span>}
            </div>
            <h1 className="mt-4 font-display text-4xl font-extrabold leading-none sm:text-5xl">{n.name}</h1>
            {n.role && <p className="mt-3 text-[15px] font-semibold text-muted">{n.role}</p>}

            <div className="mt-6 grid gap-3 sm:grid-cols-3">
              <div className="rounded-2xl border border-line bg-white/[0.04] p-3.5">
                <CalendarDays className="h-4 w-4 text-primary" />
                <div className="mt-2 text-[11px] font-bold uppercase tracking-wider text-muted">День рождения</div>
                <div className="mt-0.5 text-sm font-bold">{n.birthdayText || "—"}</div>
              </div>
              <div className="rounded-2xl border border-line bg-white/[0.04] p-3.5">
                <Globe2 className="h-4 w-4 text-primary" />
                <div className="mt-2 text-[11px] font-bold uppercase tracking-wider text-muted">Галактика</div>
                <div className="mt-0.5 text-sm font-bold">{n.galaxyName || planetLabel(n.planet)}</div>
              </div>
              <div className="rounded-2xl border border-line bg-white/[0.04] p-3.5">
                <Home className="h-4 w-4 text-primary" />
                <div className="mt-2 text-[11px] font-bold uppercase tracking-wider text-muted">Комплект мебели</div>
                <div className="mt-0.5 text-sm font-bold">{n.furnitureSet || "—"}</div>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap gap-2.5">
              <Link to="/neighbor-gifts" className="btn btn-primary">
                <Gift className="h-4 w-4" /> Подарки соседям
              </Link>
              {galaxy && (
                <Link to={`/galaxies/${galaxy.slug}`} className="btn">
                  Галактика {galaxy.title} <ArrowRight className="h-4 w-4" />
                </Link>
              )}
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-[440px]">
            <div className="pulse-glow absolute inset-8 rounded-full bg-gradient-to-tr from-primary/35 via-pink/20 to-transparent blur-3xl" />
            <SmartImage
              src={n.splash || n.icon}
              alt={n.name}
              className="relative aspect-[4/3.3] w-full rounded-[28px] border border-line bg-gradient-to-b from-white/[0.06] to-transparent"
              imgClassName="object-contain object-bottom p-3 drop-shadow-[0_18px_36px_rgba(0,0,0,0.45)]"
              eager
            />
          </div>
        </div>
      </section>

      {/* PREFERENCES */}
      {((n.loves && n.loves.length > 0) || (n.likes && n.likes.length > 0) || (n.dislikes && n.dislikes.length > 0)) && (
        <section className="mt-8">
          <h2 className="mb-4 flex items-center gap-2 font-display text-xl font-bold sm:text-2xl">
            <Gift className="h-5 w-5 text-primary" /> Что любит и не любит {n.name}
          </h2>
          <div className="grid gap-4 lg:grid-cols-3">
            {n.loves && n.loves.length > 0 && (
              <div className="card p-5">
                <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#ff77c2]/35 bg-[#ff77c2]/12 px-3 py-1 text-[12px] font-bold text-[#ffa6d6]">
                  <Heart className="h-3.5 w-3.5" /> Любит
                </div>
                <ul className="space-y-3">
                  {n.loves.map((it) => (
                    <li key={it.name} className="flex items-start gap-3">
                      <span className="grid h-11 w-11 shrink-0 place-items-center overflow-hidden rounded-xl border border-line bg-surface-2">
                        {it.img ? <SmartImage src={it.img} alt={it.name} className="h-full w-full" imgClassName="object-cover" /> : <Gift className="h-4 w-4 text-muted" />}
                      </span>
                      <span className="min-w-0">
                        <span className="block text-[13.5px] font-bold leading-snug">{it.name}</span>
                        {it.desc && <span className="mt-0.5 block text-[12px] leading-snug text-muted">{it.desc}</span>}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {n.likes && n.likes.length > 0 && (
              <div className="card p-5">
                <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#3ddc97]/35 bg-[#3ddc97]/12 px-3 py-1 text-[12px] font-bold text-[#8af0c4]">
                  <ThumbsUp className="h-3.5 w-3.5" /> Нравится
                </div>
                <div className="flex flex-wrap gap-2">
                  {n.likes.map((x) => (
                    <span key={x} className="rounded-full border border-line bg-white/[0.04] px-3 py-1.5 text-[12.5px] font-semibold">
                      {x}
                    </span>
                  ))}
                </div>
              </div>
            )}
            {n.dislikes && n.dislikes.length > 0 && (
              <div className="card p-5">
                <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#ff6b81]/35 bg-[#ff6b81]/12 px-3 py-1 text-[12px] font-bold text-[#ffa6b6]">
                  <ThumbsDown className="h-3.5 w-3.5" /> Не нравится
                </div>
                <div className="flex flex-wrap gap-2">
                  {n.dislikes.map((x) => (
                    <span key={x} className="rounded-full border border-line bg-white/[0.04] px-3 py-1.5 text-[12.5px] font-semibold">
                      {x}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>
      )}

      {/* CONTENT (loaded lazily, per neighbor) */}
      <section className="mt-8">
        {content === null ? (
          <div className="card flex flex-wrap items-center gap-3 p-6 text-sm font-semibold text-muted" aria-busy="true">
            <span className="h-5 w-5 animate-spin rounded-full border-2 border-line border-t-primary" aria-hidden />
            Загружаем подробное описание {n.name}…
          </div>
        ) : content ? (
          <ContentHtml html={content} className="prose-article neighbor-page" />
        ) : null}
      </section>
    </div>
  );
}
