import { Link } from "react-router-dom";
import { ArrowLeft, FileText } from "lucide-react";
import { infoPages, pages } from "../lib/data";
import { usePageTitle } from "../lib/utils";
import ContentHtml from "../components/ContentHtml";

const infoTitles: Record<string, string> = {
  about: "О Petit HUB",
  ad: "Реклама на сайте",
  partners: "Партнёрам",
  contacts: "Контакты",
  "privacy-policy": "Политика обработки персональных данных",
  "terms-of-service": "Пользовательское соглашение",
};

export default function InfoPage({ slug }: { slug: string }) {
  const page = infoPages[slug] || pages[slug];
  const title = page?.title || infoTitles[slug] || slug;
  usePageTitle(title);

  if (!page) {
    return (
      <div className="mx-auto w-full max-w-3xl px-4 py-20 text-center sm:px-6">
        <div className="text-5xl">📄</div>
        <h1 className="mt-4 font-display text-2xl font-bold">Страница не найдена</h1>
        <p className="mt-2 text-sm text-muted">Раздел пока не заполнен или ссылка устарела.</p>
        <Link to="/" className="btn btn-primary mt-6">
          <ArrowLeft className="h-4 w-4" /> На главную
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-8 sm:px-6 sm:py-10">
      <div className="card overflow-hidden p-6 sm:p-9">
        <div className="mb-6 flex items-center gap-3 border-b border-line pb-5">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl border border-line bg-white/5 text-primary">
            <FileText className="h-5 w-5" />
          </span>
          <div>
            <div className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-muted">Информация</div>
            <h1 className="font-display text-2xl font-bold leading-tight sm:text-3xl">{title}</h1>
          </div>
        </div>
        <ContentHtml html={page.content} className="prose-article" />
      </div>
    </div>
  );
}
