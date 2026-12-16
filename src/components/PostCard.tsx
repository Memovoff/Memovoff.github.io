import { Link } from "react-router-dom";
import { ArrowUpRight, CalendarDays, Clock } from "lucide-react";
import type { Post } from "../lib/types";
import { cn, formatDateRu, readingTime } from "../lib/utils";
import SmartImage from "./SmartImage";

const catTone: Record<string, string> = {
  "Новости": "bg-[#4cb8ff]/20 text-[#a6e2ff] border-[#4cb8ff]/35",
  "Полезное": "bg-[#3ddc97]/20 text-[#a9f3d2] border-[#3ddc97]/35",
  "Информация": "bg-[#8b6cff]/25 text-[#cfc3ff] border-[#8b6cff]/40",
  "Обновления": "bg-[#f5b942]/20 text-[#ffe0a3] border-[#f5b942]/40",
};

export function CategoryChip({ cat }: { cat: string }) {
  return (
    <span className={cn("inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-bold backdrop-blur-md", catTone[cat] || "bg-white/10 text-fg border-line")}>
      {cat}
    </span>
  );
}

export default function PostCard({ post, featured = false }: { post: Post; featured?: boolean }) {
  return (
    <Link
      to={`/articles/${post.slug}`}
      className={cn(
        "card card-hover group flex overflow-hidden",
        featured ? "flex-col md:grid md:grid-cols-2" : "flex-col"
      )}
    >
      <div className={cn("relative overflow-hidden", featured ? "aspect-[16/10] md:aspect-auto md:h-full md:min-h-[320px]" : "aspect-[16/9]")}>
        <SmartImage
          src={post.image}
          alt={post.title}
          className="h-full w-full"
          imgClassName="transition-transform duration-700 group-hover:scale-[1.05]"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/55 via-black/5 to-transparent" />
        <div className="absolute left-3.5 top-3.5 flex flex-wrap gap-1.5">
          {post.categories.slice(0, 2).map((c) => (
            <CategoryChip key={c} cat={c} />
          ))}
        </div>
      </div>
      <div className={cn("flex flex-1 flex-col p-5", featured && "md:justify-center md:p-8")}>
        <div className="mb-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[12px] font-semibold text-muted">
          <span className="inline-flex items-center gap-1.5">
            <CalendarDays className="h-3.5 w-3.5" />
            {formatDateRu(post.date)}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Clock className="h-3.5 w-3.5" />
            {readingTime(post.content)} мин чтения
          </span>
        </div>
        <h3 className={cn("font-display font-bold leading-snug text-fg transition-colors group-hover:text-primary", featured ? "text-xl sm:text-2xl" : "text-[16.5px]")}>
          {post.title}
        </h3>
        <p className={cn("mt-2.5 text-[13.5px] leading-relaxed text-muted", featured ? "line-clamp-4" : "line-clamp-3")}>{post.excerpt}</p>
        <div className="mt-4 flex items-center gap-1.5 text-[13px] font-bold text-primary">
          Читать статью
          <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </div>
      </div>
    </Link>
  );
}
