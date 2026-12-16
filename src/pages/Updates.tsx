import { Link } from "react-router-dom";
import { ArrowRight, CalendarDays, History, Sparkles } from "lucide-react";
import { postBySlug } from "../lib/data/posts";
import { updates } from "../lib/data/updates";
import { cn, usePageTitle } from "../lib/utils";
import { PageHeader } from "../components/ui";
import SmartImage from "../components/SmartImage";

const U = "https://petithub.ru/wp-content/uploads";

export default function Updates() {
  usePageTitle("Список обновлений");
  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6 sm:py-10">
      <PageHeader
        eyebrow="История версий"
        title="Список обновлений Petit Planet"
        description="Хронология обновлений игры: релизы, бета-тесты и крупные изменения. Читайте подробные списки изменений и разборы новых механик."
        icon={<img src={`${U}/2026/07/laptop_icon.webp`} alt="" className="h-full w-full object-contain" />}
      />

      <div className="relative space-y-4 before:absolute before:bottom-4 before:left-[27px] before:top-4 before:hidden before:w-px before:bg-line sm:before:block">
        {updates.map((u, idx) => {
          const slug = u.href.replace(/\/$/, "").split("/").pop() || "";
          const post = slug && slug !== "#" ? postBySlug.get(slug) : undefined;
          const inner = (
            <>
              <div className="flex flex-col gap-4 sm:flex-row">
                <div className="relative z-10 hidden shrink-0 sm:block">
                  <div className="grid h-[54px] w-[54px] place-items-center rounded-2xl border border-primary/40 bg-bg-soft shadow-lg shadow-primary/15">
                    <span className="font-display text-[12px] font-extrabold text-primary">{u.version}</span>
                  </div>
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-lg border border-primary/35 bg-primary/12 px-2.5 py-0.5 font-mono text-[12px] font-bold text-primary sm:hidden">
                      v{u.version}
                    </span>
                    {idx === 0 && (
                      <span className="inline-flex items-center gap-1 rounded-full border border-[#f5b942]/40 bg-[#f5b942]/12 px-2.5 py-0.5 text-[11px] font-bold text-[#ffd27a]">
                        <Sparkles className="h-3 w-3" /> Последнее
                      </span>
                    )}
                  </div>
                  <h2 className={cn("mt-1.5 font-display text-lg font-bold leading-snug sm:text-xl", post && "transition-colors group-hover:text-primary")}>{u.title}</h2>
                  <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[12.5px] font-semibold text-muted">
                    <span className="inline-flex items-center gap-1.5">
                      <CalendarDays className="h-3.5 w-3.5" /> {u.date}
                    </span>
                    {u.version && (
                      <span className="inline-flex items-center gap-1.5">
                        <History className="h-3.5 w-3.5" /> Версия {u.version}
                      </span>
                    )}
                  </div>
                  {post ? (
                    <div className="mt-3 inline-flex items-center gap-1.5 text-[13px] font-bold text-primary">
                      Читать список изменений <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                    </div>
                  ) : (
                    <p className="mt-2.5 text-[13.5px] leading-relaxed text-muted">
                      Первый релиз игры. Подробности — в статье о релизе и в наших гайдах.
                    </p>
                  )}
                </div>
                {u.image && (
                  <SmartImage
                    src={u.image}
                    alt={u.title}
                    className="h-32 w-full shrink-0 rounded-2xl border border-line sm:h-24 sm:w-40"
                    imgClassName="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                )}
              </div>
            </>
          );
          return post ? (
            <Link key={u.version} to={`/articles/${post.slug}`} className="card card-hover group relative flex p-5 sm:p-6">
              {inner}
            </Link>
          ) : (
            <div key={u.version} className="card group relative flex p-5 sm:p-6">
              {inner}
            </div>
          );
        })}
      </div>
    </div>
  );
}
