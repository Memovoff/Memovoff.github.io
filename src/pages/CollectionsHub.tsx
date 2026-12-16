import { Link } from "react-router-dom";
import { ArrowRight, Layers } from "lucide-react";
import { collectionList, totalCollectionItems } from "../lib/data/collections";
import { collectionDescription } from "../lib/collectionText";
import { accent, cn, plural, usePageTitle } from "../lib/utils";
import { PageHeader } from "../components/ui";
import SmartImage from "../components/SmartImage";

export default function CollectionsHub() {
  usePageTitle("Коллекции и трекеры");
  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 sm:py-10">
      <PageHeader
        eyebrow="База знаний"
        title="Коллекции и трекеры Petit Planet"
        description={`Все каталоги игры в одном месте: ${totalCollectionItems.toLocaleString("ru-RU")} предметов, существ и рецептов. Отмечайте найденное — прогресс сохраняется в вашем браузере.`}
        icon={<Layers className="h-7 w-7 text-primary" />}
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {collectionList.map((c) => {
          const a = accent(c.color);
          return (
            <Link key={c.slug} to={`/${c.slug}`} className="card card-hover group relative flex flex-col overflow-hidden p-5">
              <div className={cn("pointer-events-none absolute -right-10 -top-12 h-36 w-36 rounded-full bg-gradient-to-br blur-3xl", a.glow, "to-transparent")} />
              <div className="relative flex items-start justify-between gap-3">
                <SmartImage src={c.icon} alt={c.title} className={cn("h-16 w-16 rounded-2xl border", a.border, a.bg)} imgClassName="object-contain p-2" />
                <span className="rounded-full border border-line bg-white/5 px-2.5 py-1 text-[11.5px] font-bold text-muted">
                  {c.total} {plural(c.total, ["предмет", "предмета", "предметов"])}
                </span>
              </div>
              <h2 className="relative mt-4 font-display text-lg font-bold transition-colors group-hover:text-primary">{c.title}</h2>
              <p className="relative mt-2 flex-1 text-[13px] leading-relaxed text-muted line-clamp-3">{collectionDescription(c)}</p>
              <div className={cn("relative mt-4 inline-flex items-center gap-1.5 text-[13px] font-bold", a.text)}>
                Открыть трекер <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
