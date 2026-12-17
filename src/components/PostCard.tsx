import { Link } from "react-router-dom";
import { ArrowUpRight, CalendarDays, Clock } from "lucide-react";
import type { PostLite } from "../lib/data/posts";
import { cn, formatDateRu } from "../lib/utils";
import SmartImage from "./SmartImage";

const catTone: Record<string, string> = {
  "Новости": "tone-sky",
  "Полезное": "tone-ok",
  "Информация": "tone-iris",
  "Обновления": "tone-amber",
};

export function CategoryChip({ cat }: { cat: string }) {
  return (
    <span
      className={cn(
        "tone-bg tone-border tone-text inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-bold backdrop-blur-md",
        catTone[cat] || "tone-slate"
      )}
    >
      {cat}
    </span>
  );
}

export default function PostCard({ post, featured = false }: { post: PostLite; featured?: boolean }) {
  return (
    <Link
      to={`/articles/${post.slug}`}
      className={cn(
        "card card-hover group flex overflow-hidden",
        featured ? "flex-col md:grid md:grid-cols-[1.1fr_1fr]" : "flex-col"
      )}
    >
      <div className={cn("relative overflow-hidden", featured ? "aspect-[16/10] md:aspect-auto md:h-full md:min-h-[340px]" : "aspect-[16/10]")}>
        <SmartImage
          src={post.image}
          alt={post.title}
          className="h-full w-full"
          imgClassName="transition-transform duration-[900ms] ease-out group-hover:scale-[1.045]"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/50 via-black/0 to-transparent" />
        <div className="absolute left-4 top-4 flex flex-wrap gap-1.5">
          {post.categories.slice(0, 2).map((c) => (
            <CategoryChip key={c} cat={c} />
          ))}
        </div>
      </div>
      <div className={cn("flex flex-1 flex-col p-5 sm:p-6", featured && "md:justify-center md:p-10")}>
        <div className="mb-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-[12px] font-medium text-muted">
          <span className="inline-flex items-center gap-1.5">
            <CalendarDays className="h-3.5 w-3.5" />
            {formatDateRu(post.date)}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Clock className="h-3.5 w-3.5" />
            {post.readMin} мин чтения
          </span>
        </div>
        <h3
          className={cn(
            "font-display font-bold leading-[1.2] tracking-[-0.02em] text-fg transition-colors group-hover:text-primary",
            featured ? "text-2xl sm:text-[32px] sm:leading-[1.12]" : "text-[17px]"
          )}
        >
          {post.title}
        </h3>
        <p className={cn("mt-2.5 text-[14px] leading-relaxed text-muted", featured ? "line-clamp-4" : "line-clamp-3")}>
          {post.excerpt}
        </p>
        <div className="mt-auto flex items-center gap-1 pt-8 text-[13.5px] font-semibold text-primary">
          Читать статью
          <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
        </div>
      </div>
    </Link>
  );
}
