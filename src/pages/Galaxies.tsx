import { Link } from "react-router-dom";
import { ArrowRight, Globe2 } from "lucide-react";
import { galaxies } from "../lib/data/galaxies";
import { neighborBySlug } from "../lib/data/neighbors";
import { accent, cn, usePageTitle } from "../lib/utils";
import { PageHeader } from "../components/ui";
import SmartImage from "../components/SmartImage";

export default function Galaxies() {
  usePageTitle("Галактики");
  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 sm:py-10">
      <PageHeader
        eyebrow="Мир игры"
        title="Галактики Petit Planet"
        description="Четыре галактики, по которым путешествуют соседи: Хэся, Тафис, Норвания и Пашах. Узнайте особенности каждой планеты и кто на ней живёт."
        icon={<Globe2 className="h-7 w-7 text-primary" />}
      />

      <div className="grid gap-5 md:grid-cols-2">
        {galaxies.map((g) => {
          const a = accent(g.color);
          return (
            <Link key={g.slug} to={`/galaxies/${g.slug}`} className="card card-hover group relative overflow-hidden p-6 sm:p-7">
              <div className={cn("pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-gradient-to-br blur-3xl", a.glow, "to-transparent")} />
              <div className="relative flex items-start justify-between gap-4">
                <div className="flex items-center gap-4">
                  <SmartImage src={g.icon} alt={g.title} className={cn("h-20 w-20 rounded-3xl border", a.border, a.bg)} imgClassName="object-contain p-2.5" />
                  <div>
                    <div className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-muted">Галактика</div>
                    <h2 className="mt-0.5 font-display text-2xl font-bold transition-colors group-hover:text-primary">{g.title}</h2>
                    <div className={cn("mt-1 text-[12.5px] font-bold", a.text)}>{g.neighbors.length} соседей</div>
                  </div>
                </div>
                <span className="grid h-10 w-10 place-items-center rounded-full border border-line bg-white/5 text-muted transition-colors group-hover:border-primary/50 group-hover:text-fg">
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </span>
              </div>

              <p className="relative mt-4 text-[13.5px] leading-relaxed text-muted line-clamp-3">{g.excerpt.replace(g.title, "").trim()}</p>

              <div className="relative mt-5 flex items-center gap-2 border-t border-line pt-4">
                {g.neighbors.slice(0, 6).map((slug) => {
                  const nb = neighborBySlug.get(slug);
                  if (!nb) return null;
                  return <SmartImage key={slug} src={nb.icon} alt={nb.name} className="h-10 w-10 rounded-full border-2 border-line" imgClassName="object-cover" />;
                })}
                <span className="ml-1 text-[12.5px] font-semibold text-muted">и другие жители планеты</span>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
