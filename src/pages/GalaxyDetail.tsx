import { Link, useParams } from "react-router-dom";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { galaxies, galaxyBySlug } from "../lib/data/galaxies";
import { neighborBySlug } from "../lib/data/neighbors";
import { accent, cn, usePageTitle } from "../lib/utils";
import ContentHtml from "../components/ContentHtml";
import SmartImage from "../components/SmartImage";

export default function GalaxyDetail() {
  const { slug = "" } = useParams();
  const g = galaxyBySlug.get(slug);
  usePageTitle(g ? `Галактика ${g.title}` : "Галактика не найдена");

  if (!g) {
    return (
      <div className="mx-auto w-full max-w-3xl px-4 py-20 text-center sm:px-6">
        <div className="text-5xl">🌌</div>
        <h1 className="mt-4 font-display text-2xl font-bold">Галактика не найдена</h1>
        <p className="mt-2 text-sm text-muted">Возможно, ссылка устарела. Выберите планету из списка всех галактик.</p>
        <Link to="/galaxies" className="btn btn-primary mt-6">
          <ArrowLeft className="h-4 w-4" /> Все галактики
        </Link>
      </div>
    );
  }

  const a = accent(g.color);
  const others = galaxies.filter((x) => x.slug !== g.slug);
  const nbList = g.neighbors.map((s) => neighborBySlug.get(s)).filter(Boolean);

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <Link to="/galaxies" className="mb-5 inline-flex items-center gap-1.5 text-[13px] font-bold text-muted transition-colors hover:text-fg">
        <ArrowLeft className="h-4 w-4" /> Все галактики
      </Link>

      <section className="card fade-up relative mb-6 overflow-hidden p-6 sm:p-8">
        <div className={cn("pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full bg-gradient-to-br blur-3xl", a.glow, "to-transparent")} />
        <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center">
          <SmartImage src={g.icon} alt={g.title} className={cn("h-24 w-24 shrink-0 rounded-[28px] border", a.border, a.bg)} imgClassName="object-contain p-3" eager />
          <div>
            <div className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-muted">Галактика</div>
            <h1 className="mt-1 font-display text-3xl font-extrabold leading-tight sm:text-4xl">{g.title}</h1>
            <div className="mt-2 text-[13px] font-semibold text-muted">
              Соседи планеты:{" "}
              {nbList.map((nb, i) => (
                <span key={nb!.slug}>
                  <Link to={`/neighbors/${nb!.slug}`} className="font-bold text-primary hover:text-accent">
                    {nb!.name}
                  </Link>
                  {i < nbList.length - 1 ? ", " : ""}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_280px]">
        <section className="card p-5 sm:p-8">
          <ContentHtml html={g.content} className="prose-article galaxy-page" />
        </section>

        <aside className="space-y-4">
          <div className="card p-5">
            <h3 className="mb-3.5 font-display text-base font-bold">Другие галактики</h3>
            <div className="space-y-2">
              {others.map((o) => {
                const oa = accent(o.color);
                return (
                  <Link key={o.slug} to={`/galaxies/${o.slug}`} className="group flex items-center gap-3 rounded-2xl border border-line bg-white/[0.03] p-2.5 transition-colors hover:border-line-strong">
                    <SmartImage src={o.icon} alt={o.title} className={cn("h-11 w-11 shrink-0 rounded-xl border", oa.border, oa.bg)} imgClassName="object-contain p-1.5" />
                    <div className="min-w-0 flex-1">
                      <div className="text-sm font-bold group-hover:text-primary">{o.title}</div>
                      <div className="text-[11.5px] font-semibold text-muted">{o.neighbors.length} соседей</div>
                    </div>
                    <ArrowRight className="h-4 w-4 shrink-0 text-muted transition-transform group-hover:translate-x-0.5" />
                  </Link>
                );
              })}
            </div>
          </div>

          <div className="card p-5">
            <h3 className="mb-3 font-display text-base font-bold">Соседи {g.title}</h3>
            <div className="flex flex-wrap gap-2">
              {nbList.map((nb) => (
                <Link key={nb!.slug} to={`/neighbors/${nb!.slug}`} className="inline-flex items-center gap-2 rounded-full border border-line bg-white/[0.03] py-1 pl-1 pr-3 text-[12.5px] font-bold transition-colors hover:border-primary/45 hover:text-primary">
                  <SmartImage src={nb!.icon} alt={nb!.name} className="h-7 w-7 rounded-full" imgClassName="object-cover" />
                  {nb!.name}
                </Link>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
