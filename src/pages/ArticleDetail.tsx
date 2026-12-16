import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, CalendarDays, Clock, ListTree, PencilLine } from "lucide-react";
import { loadPostContent, postBySlug, posts } from "../lib/data/posts";
import { formatDateRu, usePageTitle } from "../lib/utils";
import ContentHtml from "../components/ContentHtml";
import PostCard, { CategoryChip } from "../components/PostCard";
import SmartImage from "../components/SmartImage";
import { PageHeader } from "../components/ui";

function buildToc(html: string) {
  const toc: { id: string; text: string; level: number }[] = [];
  let i = 0;
  const out = html.replace(/<h([23])([^>]*)>([\s\S]*?)<\/h\1>/gi, (m, lvl, attrs: string, inner: string) => {
    const text = inner.replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
    if (!text) return m;
    const id = `section-${++i}`;
    const cleanAttrs = attrs.replace(/\sid="[^"]*"/gi, "");
    toc.push({ id, text, level: Number(lvl) });
    return `<h${lvl}${cleanAttrs} id="${id}">${inner}</h${lvl}>`;
  });
  return { html: out, toc };
}

export default function ArticleDetail() {
  const { slug = "" } = useParams();
  const post = postBySlug.get(slug);
  usePageTitle(post ? post.title : "Статья не найдена");
  const [content, setContent] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    setContent(null);
    if (post) {
      loadPostContent(post.slug).then((html) => {
        if (alive) setContent(html);
      });
    }
    return () => {
      alive = false;
    };
  }, [post]);

  const { html, toc } = useMemo(() => buildToc(content || ""), [content]);
  const related = useMemo(() => {
    if (!post) return [];
    const same = posts.filter((p) => p.slug !== post.slug && p.categories.some((c) => post.categories.includes(c)));
    const others = posts.filter((p) => p.slug !== post.slug && !same.includes(p));
    return [...same, ...others].slice(0, 3);
  }, [post]);

  if (!post) {
    return (
      <div className="mx-auto w-full max-w-3xl px-4 py-20 text-center sm:px-6">
        <div className="text-5xl">🛸</div>
        <h1 className="mt-4 font-display text-2xl font-bold">Статья не найдена</h1>
        <p className="mt-2 text-sm text-muted">Возможно, материал был удалён или ссылка устарела.</p>
        <Link to="/articles" className="btn btn-primary mt-6">
          <ArrowLeft className="h-4 w-4" /> Все статьи
        </Link>
      </div>
    );
  }

  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 sm:py-10">
      <Link to="/articles" className="mb-5 inline-flex items-center gap-1.5 text-[13px] font-bold text-muted transition-colors hover:text-fg">
        <ArrowLeft className="h-4 w-4" /> Все статьи
      </Link>

      <article className="card overflow-hidden">
        {post.image && (
          <div className="relative aspect-[16/8] w-full overflow-hidden sm:aspect-[21/8]">
            <SmartImage src={post.image} alt={post.title} className="h-full w-full" eager />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent" />
            <div className="absolute bottom-4 left-4 flex flex-wrap gap-1.5 sm:bottom-6 sm:left-7">
              {post.categories.map((c) => (
                <CategoryChip key={c} cat={c} />
              ))}
            </div>
          </div>
        )}
        <div className="p-5 sm:p-8 lg:p-10">
          <div className="mb-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-[12.5px] font-semibold text-muted">
            <span className="inline-flex items-center gap-1.5">
              <CalendarDays className="h-4 w-4" /> {formatDateRu(post.date)}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-4 w-4" /> {post.readMin} мин чтения
            </span>
            {post.modified && post.modified.slice(0, 10) !== post.date.slice(0, 10) && (
              <span className="inline-flex items-center gap-1.5">
                <PencilLine className="h-4 w-4" /> Обновлено {formatDateRu(post.modified)}
              </span>
            )}
          </div>
          <h1 className="text-balance font-display text-2xl font-extrabold leading-tight sm:text-3xl lg:text-4xl">{post.title}</h1>
          {post.excerpt && <p className="mt-4 border-l-2 border-primary/60 pl-4 text-[15px] font-medium leading-relaxed text-muted sm:text-base">{post.excerpt}</p>}

          {/* mobile TOC */}
          {toc.length > 2 && (
            <details className="mt-6 rounded-2xl border border-line bg-surface-2 p-4 lg:hidden">
              <summary className="flex cursor-pointer items-center gap-2 text-sm font-bold">
                <ListTree className="h-4 w-4 text-primary" /> Содержание
              </summary>
              <ol className="mt-3 space-y-2">
                {toc.map((t) => (
                  <li key={t.id} className={t.level === 3 ? "pl-4" : ""}>
                    <button
                      type="button"
                      onClick={() => scrollTo(t.id)}
                      className="text-left text-[13px] font-semibold leading-snug text-muted hover:text-primary"
                    >
                      {t.text}
                    </button>
                  </li>
                ))}
              </ol>
            </details>
          )}

          <div className="mt-7 grid gap-8 lg:grid-cols-[minmax(0,1fr)_250px]">
            {content === null ? (
              <div className="min-w-0 space-y-3" aria-busy="true">
                <div className="h-5 w-2/3 animate-pulse rounded-lg bg-white/8" />
                <div className="h-3.5 w-full animate-pulse rounded-lg bg-white/6" />
                <div className="h-3.5 w-11/12 animate-pulse rounded-lg bg-white/6" />
                <div className="h-3.5 w-4/5 animate-pulse rounded-lg bg-white/6" />
                <div className="h-44 w-full animate-pulse rounded-2xl bg-white/5" />
                <div className="text-[12.5px] font-semibold text-muted">Загружаем статью…</div>
              </div>
            ) : (
              <ContentHtml html={html} className="prose-article min-w-0" />
            )}

            {toc.length > 2 && (
              <aside className="hidden lg:block">
                <div className="sticky top-24 rounded-2xl border border-line bg-surface-2 p-4">
                  <div className="mb-3 flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-[0.14em] text-muted">
                    <ListTree className="h-4 w-4 text-primary" /> Содержание
                  </div>
                  <nav className="max-h-[65vh] space-y-1.5 overflow-y-auto pr-1">
                    {toc.map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => scrollTo(t.id)}
                        className={`block w-full text-left text-[12.5px] font-semibold leading-snug text-muted transition-colors hover:text-primary ${t.level === 3 ? "pl-3" : ""}`}
                      >
                        {t.text}
                      </button>
                    ))}
                  </nav>
                </div>
              </aside>
            )}
          </div>
        </div>
      </article>

      {related.length > 0 && (
        <section className="mt-12">
          <PageHeader eyebrow="Читайте также" title="Другие материалы по теме" />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((p) => (
              <PostCard key={p.id} post={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
