import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import {
  ArrowUpRight,
  FileText,
  Info,
  Layers,
  Loader2,
  LogOut,
  Moon,
  Plus,
  RefreshCw,
  Search,
  ShieldCheck,
  Sparkles,
  Sun,
  Ticket,
  Trash2,
  Users,
} from "lucide-react";
import {
  actionsUrl,
  clearStoredToken,
  errMessage,
  getStoredToken,
  readJsonFile,
  storeToken,
  verifyToken,
  writeJsonFile,
  type CommitResult,
  type RepoAccess,
} from "../lib/github";
import { cn, usePageTitle, useTheme } from "../lib/utils";
import { Brand } from "../components/Logo";
import ContentHtml from "../components/ContentHtml";
import type { Collection, InfoPage, Neighbor, NeighborGift, Post, Promo, Update } from "../lib/types";
import {
  Checkbox,
  Field,
  ImageField,
  NoticeBar,
  SaveButton,
  Select,
  TextArea,
  TextInput,
  localInputToIso,
  unixToLocalInput,
  type Notice,
} from "../admin/fields";

const CATEGORIES = ["Новости", "Полезное", "Информация", "Обновления"];
const PLANETS: { value: string; label: string }[] = [
  { value: "hexia", label: "Хэся" },
  { value: "taffe", label: "Тафис" },
  { value: "norvanya", label: "Норвания" },
  { value: "pashah", label: "Пашах" },
  { value: "npc", label: "Жители (NPC)" },
];
const INFO_LABELS: Record<string, string> = {
  about: "О Планетарии",
  ad: "Реклама",
  partners: "Партнёрам",
  contacts: "Контакты",
  "privacy-policy": "Политика",
  "terms-of-service": "Соглашение",
};

/* ------------------------------------------------------------------ */
/*  Data hooks                                                         */
/* ------------------------------------------------------------------ */

type Resource<T> = { data: T; sha: string; original: string };

function useResource<T>(path: string, token: string, enabled: boolean) {
  const [res, setRes] = useState<Resource<T> | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const r = await readJsonFile<T>(path, token);
      setRes({ data: r.data, sha: r.sha, original: JSON.stringify(r.data) });
    } catch (e) {
      setError(errMessage(e));
    } finally {
      setLoading(false);
    }
  }, [path, token]);
  useEffect(() => {
    if (enabled && !res && !loading && !error) void load();
  }, [enabled, res, loading, error, load]);
  const dirty = !!res && JSON.stringify(res.data) !== res.original;
  return { res, setRes, loading, error, load, dirty };
}

function useCommit(token: string) {
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<Notice | null>(null);
  const commit = useCallback(
    async (path: string, data: unknown, message: string, done?: (r: CommitResult) => void) => {
      setBusy(true);
      setNotice(null);
      try {
        const out = await writeJsonFile(path, data, token, message);
        done?.(out);
        setNotice({
          ok: true,
          text: "Изменения сохранены в репозиторий. Сайт обновится автоматически через 1–2 минуты.",
          commitUrl: out.url || undefined,
        });
      } catch (e) {
        setNotice({ ok: false, text: `Не удалось сохранить: ${errMessage(e)}` });
      } finally {
        setBusy(false);
      }
    },
    [token]
  );
  const fail = useCallback((text: string) => setNotice({ ok: false, text }), []);
  return { busy, notice, setNotice, commit, fail };
}

function useUnsavedWarning(dirty: boolean) {
  useEffect(() => {
    if (!dirty) return;
    const handler = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [dirty]);
}

/* ------------------------------------------------------------------ */
/*  Small UI pieces                                                    */
/* ------------------------------------------------------------------ */

function Loading({ label }: { label: string }) {
  return (
    <div className="flex items-center justify-center gap-2.5 py-16 text-sm font-semibold text-muted">
      <Loader2 className="h-5 w-5 animate-spin text-primary" />
      {label}
    </div>
  );
}

function LoadError({ text, onRetry }: { text: string; onRetry: () => void }) {
  return (
    <div className="card flex flex-col items-center gap-3 p-8 text-center">
      <p className="text-sm font-semibold text-fg">{text}</p>
      <button type="button" className="btn btn-ghost" onClick={onRetry}>
        <RefreshCw className="h-4 w-4" />
        Повторить
      </button>
    </div>
  );
}

function HtmlPreview({ html }: { html: string }) {
  return (
    <div
      className="prose-article max-h-[440px] overflow-auto rounded-2xl border border-line bg-surface p-5"
      onClickCapture={(e) => {
        if ((e.target as HTMLElement).closest("a")) e.preventDefault();
      }}
    >
      {html.trim() ? <ContentHtml html={html} /> : <p className="text-sm text-muted">Предпросмотр пуст.</p>}
    </div>
  );
}

function HtmlEditor({
  value,
  onChange,
  token: _token,
  rows = 16,
  placeholder,
}: {
  value: string;
  onChange: (v: string) => void;
  token?: string;
  rows?: number;
  placeholder?: string;
}) {
  const [preview, setPreview] = useState(false);
  return (
    <div>
      <div className="mb-2 flex items-center justify-between gap-2">
        <span className="text-[12px] font-bold uppercase tracking-[0.08em] text-muted">Текст (HTML)</span>
        <div className="flex items-center gap-0.5 rounded-full border border-line bg-surface-2 p-0.5">
          <button
            type="button"
            onClick={() => setPreview(false)}
            className={cn(
              "rounded-full px-3 py-1 text-[12px] font-bold transition-colors",
              !preview ? "bg-primary text-white" : "text-muted hover:text-fg"
            )}
          >
            HTML
          </button>
          <button
            type="button"
            onClick={() => setPreview(true)}
            className={cn(
              "rounded-full px-3 py-1 text-[12px] font-bold transition-colors",
              preview ? "bg-primary text-white" : "text-muted hover:text-fg"
            )}
          >
            Предпросмотр
          </button>
        </div>
      </div>
      {preview ? (
        <HtmlPreview html={value} />
      ) : (
        <TextArea mono rows={rows} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} />
      )}
    </div>
  );
}

function SearchBox({ value, onChange, placeholder }: { value: string; onChange: (v: string) => void; placeholder: string }) {
  return (
    <div className="relative mb-2">
      <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
      <TextInput
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="input-pl"
        style={{ paddingLeft: 36 }}
      />
    </div>
  );
}

function ItemList({
  items,
  selected,
  onSelect,
  query,
  placeholder,
}: {
  items: { key: string; title: string; sub?: string }[];
  selected: string;
  onSelect: (key: string) => void;
  query: string;
  placeholder: string;
}) {
  const q = query.trim().toLowerCase();
  const filtered = items.filter((it) => !q || (it.title + " " + (it.sub || "")).toLowerCase().includes(q));
  return (
    <div className="max-h-[65vh] space-y-1 overflow-auto pr-1">
      {filtered.map((it) => (
        <button
          key={it.key}
          type="button"
          onClick={() => onSelect(it.key)}
          className={cn(
            "block w-full rounded-xl px-3 py-2.5 text-left transition-colors",
            it.key === selected ? "bg-primary/12 text-fg" : "text-muted hover:bg-fg/5 hover:text-fg"
          )}
        >
          <span className="line-clamp-2 text-[13px] font-bold leading-snug">{it.title || "Без названия"}</span>
          {it.sub && <span className="mt-1 block truncate font-mono text-[11px] opacity-70">{it.sub}</span>}
        </button>
      ))}
      {!filtered.length && <p className="p-3 text-sm text-muted">{placeholder}</p>}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Login                                                              */
/* ------------------------------------------------------------------ */

function Login({ onLogin, initialError }: { onLogin: (token: string, access: RepoAccess) => void; initialError?: string }) {
  const [value, setValue] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(initialError || "");
  const [show, setShow] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const t = value.trim();
    if (!t) {
      setError("Вставьте токен GitHub.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const access = await verifyToken(t);
      storeToken(t);
      onLogin(t, access);
    } catch (err) {
      setError(errMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="relative mx-auto flex w-full max-w-lg flex-1 items-center px-4 py-12">
      <div className="pointer-events-none absolute -right-20 -top-10 -z-10 h-72 w-72 rounded-full bg-primary/15 blur-[90px]" />
      <div className="pointer-events-none absolute -left-16 bottom-0 -z-10 h-56 w-56 rounded-full bg-iris/10 blur-[80px]" />
      <div className="card w-full p-6 sm:p-8">
        <div className="flex items-center justify-between gap-3">
          <Brand />
          <span className="chip">Админка</span>
        </div>
        <h1 className="mt-6 font-display text-2xl font-extrabold tracking-[-0.03em]">Вход для редактирования</h1>
        <p className="mt-2 text-[14px] leading-relaxed text-muted">
          Панель работает напрямую с репозиторием на GitHub: сохранение создаёт коммит в <span className="font-mono">main</span>,
          после чего сайт пересобирается автоматически. Сервер не нужен.
        </p>

        <ol className="mt-4 space-y-1.5 rounded-2xl border border-line bg-surface-2 p-4 text-[13px] leading-relaxed text-muted">
          <li>
            <b className="text-fg">1.</b> Откройте{" "}
            <a
              href="https://github.com/settings/personal-access-tokens/new"
              target="_blank"
              rel="noreferrer"
              className="font-bold text-primary hover:underline"
            >
              GitHub → Fine-grained tokens → Generate new token ↗
            </a>
          </li>
          <li>
            <b className="text-fg">2.</b> Repository access → <b className="text-fg">Only select repositories</b> →{" "}
            <span className="font-mono">Memovoff/Memovoff.github.io</span>
          </li>
          <li>
            <b className="text-fg">3.</b> Permissions → Repository permissions →{" "}
            <b className="text-fg">Contents: Read and write</b> (Metadata подтянется сам)
          </li>
          <li>
            <b className="text-fg">4.</b> Скопируйте токен (<span className="font-mono">github_pat_…</span>) и вставьте ниже.
          </li>
        </ol>

        <form onSubmit={submit} className="mt-5 space-y-3">
          <Field label="Токен GitHub">
            <div className="flex gap-2">
              <TextInput
                type={show ? "text" : "password"}
                value={value}
                onChange={(e) => setValue(e.target.value)}
                placeholder="github_pat_…"
                autoComplete="off"
                spellCheck={false}
                className="min-w-0 flex-1 input-mono"
              />
              <button type="button" className="btn btn-ghost btn-sm shrink-0" onClick={() => setShow((v) => !v)}>
                {show ? "Скрыть" : "Показать"}
              </button>
            </div>
          </Field>
          {error && (
            <p className="rounded-xl border border-rose/40 bg-rose/10 px-3.5 py-2.5 text-[13px] font-semibold text-fg">{error}</p>
          )}
          <button type="submit" disabled={busy} className="btn btn-primary w-full">
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <ShieldCheck className="h-4 w-4" />}
            {busy ? "Проверка токена…" : "Войти"}
          </button>
        </form>

        <p className="mt-4 text-[12px] leading-relaxed text-muted">
          Токен хранится только в этом браузере (localStorage) и отправляется только на{" "}
          <span className="font-mono">api.github.com</span>. Не входите на чужих устройствах; после работы нажмите «Выйти».
        </p>
        <Link to="/" className="mt-4 inline-flex items-center gap-1.5 text-[13px] font-bold text-primary hover:underline">
          ← Вернуться на сайт
        </Link>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Articles                                                           */
/* ------------------------------------------------------------------ */

function ArticlesAdmin({ token, active }: { token: string; active: boolean }) {
  const { res, setRes, loading, error, load, dirty } = useResource<Post[]>("src/data/posts.json", token, active);
  const { busy, notice, setNotice, commit, fail } = useCommit(token);
  const [idx, setIdx] = useState(0);
  const [query, setQuery] = useState("");
  useUnsavedWarning(dirty);

  const list = res?.data ?? [];
  const post = idx >= 0 && idx < list.length ? list[idx] : undefined;
  useEffect(() => {
    if (!res) return;
    if (!res.data.length) setIdx(0);
    else if (idx >= res.data.length) setIdx(res.data.length - 1);
  }, [res, idx]);

  const patch = (p: Partial<Post>) => {
    if (!res) return;
    setRes({ ...res, data: res.data.map((it, i) => (i === idx ? { ...it, ...p } : it)) });
  };

  const add = () => {
    if (!res) return;
    const maxId = res.data.reduce((m, p) => Math.max(m, Number(p.id) || 0), 0);
    const now = new Date().toISOString().slice(0, 19);
    let slug = `novaya-statya-${maxId + 1}`;
    while (res.data.some((p) => p.slug === slug)) slug += "-2";
    const item: Post = {
      id: maxId + 1,
      slug,
      title: "Новая статья",
      excerpt: "",
      content: "<p></p>",
      date: now,
      modified: now,
      categories: ["Новости"],
      image: "",
    };
    setRes({ ...res, data: [...res.data, item] });
    setIdx(res.data.length);
  };

  const remove = () => {
    if (!res || !post) return;
    if (!window.confirm(`Удалить статью «${post.title || post.slug}»? Изменение применится после нажатия «Сохранить» и деплоя.`)) return;
    const next = res.data.filter((_, i) => i !== idx);
    setRes({ ...res, data: next });
    setIdx(Math.max(0, Math.min(idx, next.length - 1)));
  };

  const save = () => {
    if (!res) return;
    const seen = new Set<string>();
    for (const p of res.data) {
      if (!p.title.trim()) return fail("Укажите заголовок у всех статей.");
      if (!/^[a-z0-9-]+$/.test(p.slug)) return fail(`Некорректный slug: «${p.slug}». Используйте латиницу, цифры и дефис.`);
      if (seen.has(p.slug)) return fail(`Slug повторяется: «${p.slug}».`);
      seen.add(p.slug);
      if (p.image && !/^(\/media\/|https?:\/\/)/.test(p.image)) {
        return fail(`Путь к обложке должен начинаться с /media/ или https:// (статья «${p.title}»).`);
      }
    }
    void commit("src/data/posts.json", res.data, `Статьи: обновление через админку (${res.data.length})`, (out) =>
      setRes({ data: res.data, sha: out.sha, original: JSON.stringify(res.data) })
    );
  };

  if (loading) return <Loading label="Загружаем статьи из GitHub…" />;
  if (error) return <LoadError text={error} onRetry={load} />;
  if (!res) return null;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-[13px] text-muted">
          Статей: <b className="text-fg">{list.length}</b>
        </p>
        <div className="flex items-center gap-2">
          <button type="button" className="btn btn-ghost" onClick={add}>
            <Plus className="h-4 w-4" />
            Новая статья
          </button>
          <SaveButton dirty={dirty} busy={busy} onSave={save} />
        </div>
      </div>
      {notice && <NoticeBar notice={notice} onClose={() => setNotice(null)} actionsUrl={actionsUrl()} />}

      <div className="grid gap-5 lg:grid-cols-[300px_minmax(0,1fr)]">
        <aside className="card p-3">
          <SearchBox value={query} onChange={setQuery} placeholder="Поиск по статьям…" />
          <ItemList
            items={list.map((p, i) => ({ key: String(i), title: p.title, sub: `/${p.slug}` }))}
            selected={String(idx)}
            onSelect={(k) => setIdx(Number(k))}
            query={query}
            placeholder="Статьи не найдены"
          />
        </aside>

        <section className="card space-y-4 p-5">
          {post ? (
            <>
              <div className="grid gap-3 sm:grid-cols-2">
                <Field label="Заголовок" className="sm:col-span-2">
                  <TextInput value={post.title} onChange={(e) => patch({ title: e.target.value })} />
                </Field>
                <Field
                  label="Slug (адрес)"
                  hint="Латиница, цифры, дефис. Меняйте осторожно: старый URL перестанет открываться."
                >
                  <TextInput
                    value={post.slug}
                    onChange={(e) => patch({ slug: e.target.value.toLowerCase().replace(/\s+/g, "-") })}
                    className="input-mono"
                  />
                </Field>
                <Field label="ID">
                  <TextInput type="number" value={post.id} onChange={(e) => patch({ id: Number(e.target.value) || 0 })} />
                </Field>
                <Field label="Дата публикации">
                  <TextInput
                    type="datetime-local"
                    value={unixToLocalInput(post.date)}
                    onChange={(e) => patch({ date: localInputToIso(e.target.value) })}
                  />
                </Field>
                <Field label="Дата обновления">
                  <TextInput
                    type="datetime-local"
                    value={unixToLocalInput(post.modified)}
                    onChange={(e) => patch({ modified: localInputToIso(e.target.value) })}
                  />
                </Field>
                <Field label="Обложка" className="sm:col-span-2">
                  <ImageField value={post.image} onChange={(v) => patch({ image: v })} token={token} />
                </Field>
                <Field label="Категории" className="sm:col-span-2">
                  <div className="flex flex-wrap gap-2">
                    {CATEGORIES.map((c) => (
                      <Checkbox
                        key={c}
                        label={c}
                        checked={post.categories.includes(c)}
                        onChange={(on) =>
                          patch({
                            categories: on ? [...post.categories, c] : post.categories.filter((x) => x !== c),
                          })
                        }
                      />
                    ))}
                  </div>
                </Field>
                <Field label="Краткое описание (для карточки и поиска)" className="sm:col-span-2">
                  <TextArea rows={3} value={post.excerpt} onChange={(e) => patch({ excerpt: e.target.value })} />
                </Field>
              </div>

              <HtmlEditor value={post.content} onChange={(v) => patch({ content: v })} rows={18} placeholder="<p>Текст статьи…</p>" />

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line pt-4">
                <button type="button" className="btn btn-danger btn-sm" onClick={remove}>
                  <Trash2 className="h-3.5 w-3.5" />
                  Удалить
                </button>
                <div className="flex flex-wrap items-center gap-3">
                  <span className="text-[12px] text-muted">{dirty ? "Есть несохранённые изменения" : "Всё сохранено"}</span>
                  <SaveButton dirty={dirty} busy={busy} onSave={save} />
                </div>
              </div>
            </>
          ) : (
            <p className="py-10 text-center text-sm text-muted">Выберите статью слева или создайте новую.</p>
          )}
        </section>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Promocodes                                                         */
/* ------------------------------------------------------------------ */

function PromosAdmin({ token, active }: { token: string; active: boolean }) {
  const { res, setRes, loading, error, load, dirty } = useResource<Promo[]>("src/data/promocodes.json", token, active);
  const { busy, notice, setNotice, commit, fail } = useCommit(token);
  useUnsavedWarning(dirty);

  if (loading) return <Loading label="Загружаем промокоды из GitHub…" />;
  if (error) return <LoadError text={error} onRetry={load} />;
  if (!res) return null;

  const list = res.data;
  const patch = (i: number, p: Partial<Promo>) =>
    setRes({ ...res, data: res.data.map((it, j) => (j === i ? { ...it, ...p } : it)) });
  const add = () =>
    setRes({
      ...res,
      data: [
        ...res.data,
        { code: "", expiry: new Date(Date.now() + 30 * 86400_000).toISOString(), expired: false, rewards: [] },
      ],
    });
  const remove = (i: number) => {
    if (!window.confirm(`Удалить промокод «${res.data[i].code || "без кода"}»?`)) return;
    setRes({ ...res, data: res.data.filter((_, j) => j !== i) });
  };

  const save = () => {
    const seen = new Set<string>();
    for (const p of res.data) {
      const code = p.code.trim().toUpperCase();
      if (!code) return fail("Укажите код у всех промокодов.");
      if (seen.has(code)) return fail(`Промокод повторяется: «${code}».`);
      seen.add(code);
      if (Number.isNaN(new Date(p.expiry).getTime())) return fail(`Некорректная дата окончания у промокода «${code}».`);
    }
    const cleaned = res.data.map((p) => ({
      ...p,
      code: p.code.trim().toUpperCase(),
      rewards: p.rewards.filter((r) => r.name.trim() || r.img.trim()),
    }));
    void commit("src/data/promocodes.json", cleaned, `Промокоды: обновление через админку (${cleaned.length})`, (out) =>
      setRes({ data: cleaned, sha: out.sha, original: JSON.stringify(cleaned) })
    );
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-[13px] text-muted">
          Промокодов: <b className="text-fg">{list.length}</b>. Активные/истёкшие считаются автоматически по дате и флагу.
        </p>
        <div className="flex items-center gap-2">
          <button type="button" className="btn btn-ghost" onClick={add}>
            <Plus className="h-4 w-4" />
            Добавить промокод
          </button>
          <SaveButton dirty={dirty} busy={busy} onSave={save} />
        </div>
      </div>
      {notice && <NoticeBar notice={notice} onClose={() => setNotice(null)} actionsUrl={actionsUrl()} />}

      <div className="grid gap-4">
        {list.map((p, i) => (
          <div key={i} className="card space-y-3 p-4 sm:p-5">
            <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto_auto] sm:items-end">
              <Field label="Код">
                <TextInput
                  value={p.code}
                  onChange={(e) => patch(i, { code: e.target.value.toUpperCase() })}
                  placeholder="PTPL0101"
                  className="input-mono"
                />
              </Field>
              <Field label="Действует до">
                <TextInput
                  type="datetime-local"
                  value={unixToLocalInput(p.expiry)}
                  onChange={(e) => patch(i, { expiry: localInputToIso(e.target.value) })}
                />
              </Field>
              <div className="pb-1">
                <Checkbox label="Истёк" checked={p.expired} onChange={(v) => patch(i, { expired: v })} />
              </div>
              <button type="button" className="btn btn-danger btn-sm mb-0.5" onClick={() => remove(i)}>
                <Trash2 className="h-3.5 w-3.5" />
                Удалить
              </button>
            </div>

            <div className="space-y-2 rounded-2xl border border-line bg-surface-2/60 p-3">
              <span className="block text-[12px] font-bold uppercase tracking-[0.08em] text-muted">Награды</span>
              {p.rewards.map((r, ri) => (
                <div key={ri} className="grid gap-2 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] sm:items-center">
                  <TextInput
                    value={r.name}
                    onChange={(e) =>
                      patch(i, { rewards: p.rewards.map((it, j) => (j === ri ? { ...it, name: e.target.value } : it)) })
                    }
                    placeholder="Название награды"
                  />
                  <ImageField
                    value={r.img}
                    onChange={(v) =>
                      patch(i, { rewards: p.rewards.map((it, j) => (j === ri ? { ...it, img: v } : it)) })
                    }
                    token={token}
                    note={false}
                    placeholder="/media/... (иконка)"
                  />
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm px-2"
                    onClick={() => patch(i, { rewards: p.rewards.filter((_, j) => j !== ri) })}
                    aria-label="Удалить награду"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => patch(i, { rewards: [...p.rewards, { name: "", img: "" }] })}
              >
                <Plus className="h-4 w-4" />
                Добавить награду
              </button>
            </div>
          </div>
        ))}
        {!list.length && (
          <div className="card p-8 text-center text-sm text-muted">Промокодов пока нет — добавьте первый.</div>
        )}
      </div>
      <div className="flex justify-end">
        <SaveButton dirty={dirty} busy={busy} onSave={save} />
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Updates                                                            */
/* ------------------------------------------------------------------ */

function UpdatesAdmin({ token, active }: { token: string; active: boolean }) {
  const { res, setRes, loading, error, load, dirty } = useResource<Update[]>("src/data/updates.json", token, active);
  const { busy, notice, setNotice, commit, fail } = useCommit(token);
  useUnsavedWarning(dirty);

  if (loading) return <Loading label="Загружаем обновления из GitHub…" />;
  if (error) return <LoadError text={error} onRetry={load} />;
  if (!res) return null;

  const list = res.data;
  const patch = (i: number, p: Partial<Update>) =>
    setRes({ ...res, data: res.data.map((it, j) => (j === i ? { ...it, ...p } : it)) });
  const add = () =>
    setRes({
      ...res,
      data: [...res.data, { version: "", title: "Новое обновление", date: "", href: "/updates", image: "", cls: "" }],
    });
  const remove = (i: number) => {
    if (!window.confirm(`Удалить обновление «${res.data[i].title || res.data[i].version}»?`)) return;
    setRes({ ...res, data: res.data.filter((_, j) => j !== i) });
  };
  const save = () => {
    for (const u of res.data) {
      if (!u.title.trim()) return fail("Укажите название у всех обновлений.");
      if (u.href && !/^(\/|#|https?:\/\/)/.test(u.href)) {
        return fail(`Ссылка «${u.href}» должна начинаться с /, # или https://`);
      }
    }
    void commit("src/data/updates.json", res.data, `Обновления: обновление через админку (${res.data.length})`, (out) =>
      setRes({ data: res.data, sha: out.sha, original: JSON.stringify(res.data) })
    );
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-[13px] text-muted">
          Записей: <b className="text-fg">{list.length}</b>. Показываются на странице «Обновления» и на главной.
        </p>
        <div className="flex items-center gap-2">
          <button type="button" className="btn btn-ghost" onClick={add}>
            <Plus className="h-4 w-4" />
            Добавить обновление
          </button>
          <SaveButton dirty={dirty} busy={busy} onSave={save} />
        </div>
      </div>
      {notice && <NoticeBar notice={notice} onClose={() => setNotice(null)} actionsUrl={actionsUrl()} />}

      <div className="grid gap-4">
        {list.map((u, i) => (
          <div key={i} className="card space-y-3 p-4 sm:p-5">
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Версия">
                <TextInput value={u.version} onChange={(e) => patch(i, { version: e.target.value })} placeholder="1.0" />
              </Field>
              <Field label="Дата (текстом)">
                <TextInput value={u.date} onChange={(e) => patch(i, { date: e.target.value })} placeholder="17 декабря 2026" />
              </Field>
              <Field label="Название" className="sm:col-span-2">
                <TextInput value={u.title} onChange={(e) => patch(i, { title: e.target.value })} />
              </Field>
              <Field label="Ссылка" hint="Внутренний путь (/articles/slug, /updates) или #">
                <TextInput value={u.href} onChange={(e) => patch(i, { href: e.target.value })} className="input-mono" />
              </Field>
              <Field label="Служебный класс" hint="Можно оставить пустым">
                <TextInput value={u.cls} onChange={(e) => patch(i, { cls: e.target.value })} className="input-mono" />
              </Field>
              <Field label="Картинка" className="sm:col-span-2">
                <ImageField value={u.image} onChange={(v) => patch(i, { image: v })} token={token} />
              </Field>
            </div>
            <div className="flex justify-end">
              <button type="button" className="btn btn-danger btn-sm" onClick={() => remove(i)}>
                <Trash2 className="h-3.5 w-3.5" />
                Удалить
              </button>
            </div>
          </div>
        ))}
        {!list.length && <div className="card p-8 text-center text-sm text-muted">Записей пока нет.</div>}
      </div>
      <div className="flex justify-end">
        <SaveButton dirty={dirty} busy={busy} onSave={save} />
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Info pages                                                         */
/* ------------------------------------------------------------------ */

function InfoAdmin({ token, active }: { token: string; active: boolean }) {
  const { res, setRes, loading, error, load, dirty } = useResource<Record<string, InfoPage>>(
    "src/data/info.json",
    token,
    active
  );
  const { busy, notice, setNotice, commit, fail } = useCommit(token);
  const [key, setKey] = useState("about");
  useUnsavedWarning(dirty);

  if (loading) return <Loading label="Загружаем инфо-страницы из GitHub…" />;
  if (error) return <LoadError text={error} onRetry={load} />;
  if (!res) return null;

  const keys = Object.keys(res.data);
  const currentKey = keys.includes(key) ? key : keys[0];
  const page = res.data[currentKey];

  const patch = (p: Partial<InfoPage>) => {
    if (!page) return;
    setRes({ ...res, data: { ...res.data, [currentKey]: { ...page, ...p } } });
  };
  const save = () => {
    for (const [k, p] of Object.entries(res.data)) {
      if (!p.title.trim()) return fail(`Укажите заголовок страницы «${INFO_LABELS[k] || k}».`);
    }
    void commit("src/data/info.json", res.data, `Инфо-страницы: обновление через админку`, (out) =>
      setRes({ data: res.data, sha: out.sha, original: JSON.stringify(res.data) })
    );
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {keys.map((k) => (
            <button
              key={k}
              type="button"
              className={cn("pill-tab", k === currentKey && "active")}
              onClick={() => setKey(k)}
            >
              {INFO_LABELS[k] || k}
            </button>
          ))}
        </div>
        <SaveButton dirty={dirty} busy={busy} onSave={save} />
      </div>
      {notice && <NoticeBar notice={notice} onClose={() => setNotice(null)} actionsUrl={actionsUrl()} />}

      {page && (
        <section className="card space-y-4 p-5">
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Заголовок">
              <TextInput value={page.title} onChange={(e) => patch({ title: e.target.value })} />
            </Field>
            <Field label="Дата обновления">
              <TextInput
                type="datetime-local"
                value={unixToLocalInput(page.modified)}
                onChange={(e) => patch({ modified: localInputToIso(e.target.value) })}
              />
            </Field>
            <Field label="Краткое описание" className="sm:col-span-2">
              <TextArea rows={2} value={page.excerpt} onChange={(e) => patch({ excerpt: e.target.value })} />
            </Field>
            <Field label="Изображение (необязательно)" className="sm:col-span-2">
              <ImageField value={page.image || ""} onChange={(v) => patch({ image: v })} token={token} />
            </Field>
          </div>
          <HtmlEditor value={page.content} onChange={(v) => patch({ content: v })} rows={20} />
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line pt-4">
            <Link
              to={`/${currentKey}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 text-[13px] font-bold text-primary hover:underline"
            >
              Открыть страницу на сайте <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
            <div className="flex items-center gap-3">
              <span className="text-[12px] text-muted">{dirty ? "Есть несохранённые изменения" : "Всё сохранено"}</span>
              <SaveButton dirty={dirty} busy={busy} onSave={save} />
            </div>
          </div>
        </section>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Neighbors                                                          */
/* ------------------------------------------------------------------ */

function GiftsEditor({
  items,
  onChange,
  token,
}: {
  items: NeighborGift[];
  onChange: (v: NeighborGift[]) => void;
  token: string;
}) {
  return (
    <div className="space-y-2">
      {items.map((g, i) => (
        <div key={i} className="grid gap-2 rounded-2xl border border-line bg-surface-2/60 p-3 sm:grid-cols-2">
          <TextInput
            value={g.name || ""}
            onChange={(e) => onChange(items.map((it, j) => (j === i ? { ...it, name: e.target.value } : it)))}
            placeholder="Название"
          />
          <ImageField
            value={g.img || ""}
            onChange={(v) => onChange(items.map((it, j) => (j === i ? { ...it, img: v } : it)))}
            token={token}
            note={false}
            placeholder="/media/... (иконка)"
          />
          <TextInput
            value={g.desc || ""}
            onChange={(e) => onChange(items.map((it, j) => (j === i ? { ...it, desc: e.target.value } : it)))}
            placeholder="Описание"
            className="sm:col-span-2"
          />
          <div className="flex justify-end sm:col-span-2">
            <button
              type="button"
              className="btn btn-ghost btn-sm px-2"
              onClick={() => onChange(items.filter((_, j) => j !== i))}
              aria-label="Удалить подарок"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        </div>
      ))}
      <button type="button" className="btn btn-ghost btn-sm" onClick={() => onChange([...items, { name: "", img: "", desc: "" }])}>
        <Plus className="h-4 w-4" />
        Добавить подарок
      </button>
    </div>
  );
}

function NeighborsAdmin({ token, active }: { token: string; active: boolean }) {
  const { res, setRes, loading, error, load, dirty } = useResource<Neighbor[]>("src/data/neighbors.json", token, active);
  const { busy, notice, setNotice, commit, fail } = useCommit(token);
  const [idx, setIdx] = useState(0);
  const [query, setQuery] = useState("");
  useUnsavedWarning(dirty);

  const list = res?.data ?? [];
  const n = idx >= 0 && idx < list.length ? list[idx] : undefined;
  useEffect(() => {
    if (!res) return;
    if (!res.data.length) setIdx(0);
    else if (idx >= res.data.length) setIdx(res.data.length - 1);
  }, [res, idx]);

  const patch = (p: Partial<Neighbor>) => {
    if (!res) return;
    setRes({ ...res, data: res.data.map((it, i) => (i === idx ? { ...it, ...p } : it)) });
  };

  const save = () => {
    if (!res) return;
    const seen = new Set<string>();
    for (const it of res.data) {
      if (!it.name.trim()) return fail("Укажите имя у всех соседей.");
      if (!/^[a-z0-9-]+$/.test(it.slug)) return fail(`Некорректный slug: «${it.slug}» (у соседа «${it.name}»).`);
      if (seen.has(it.slug)) return fail(`Slug повторяется: «${it.slug}».`);
      seen.add(it.slug);
    }
    const cleaned = res.data.map((it) => ({
      ...it,
      likes: (it.likes || []).map((s) => s.trim()).filter(Boolean),
      dislikes: (it.dislikes || []).map((s) => s.trim()).filter(Boolean),
      loves: (it.loves || []).filter((g) => g.name.trim() || g.img.trim() || g.desc.trim()),
    }));
    void commit("src/data/neighbors.json", cleaned, `Соседи: обновление через админку (${cleaned.length})`, (out) =>
      setRes({ data: cleaned, sha: out.sha, original: JSON.stringify(cleaned) })
    );
  };

  if (loading) return <Loading label="Загружаем соседей из GitHub…" />;
  if (error) return <LoadError text={error} onRetry={load} />;
  if (!res) return null;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-[13px] text-muted">
          Соседей: <b className="text-fg">{list.length}</b>. Добавление и удаление соседей — через JSON-файлы (связано с картой,
          галактиками и чек-листом).
        </p>
        <SaveButton dirty={dirty} busy={busy} onSave={save} />
      </div>
      {notice && <NoticeBar notice={notice} onClose={() => setNotice(null)} actionsUrl={actionsUrl()} />}

      <div className="grid gap-5 lg:grid-cols-[260px_minmax(0,1fr)]">
        <aside className="card p-3">
          <SearchBox value={query} onChange={setQuery} placeholder="Поиск по соседям…" />
          <ItemList
            items={list.map((it, i) => ({ key: String(i), title: it.name, sub: `/${it.slug}` }))}
            selected={String(idx)}
            onSelect={(k) => setIdx(Number(k))}
            query={query}
            placeholder="Соседи не найдены"
          />
        </aside>

        <section className="card space-y-4 p-5">
          {n ? (
            <>
              <div className="grid gap-3 sm:grid-cols-2">
                <Field label="Имя">
                  <TextInput value={n.name} onChange={(e) => patch({ name: e.target.value })} />
                </Field>
                <Field label="Slug" hint="Меняйте только вместе со ссылками в map.json, galaxies.json, checklist.json и тир-листах.">
                  <TextInput
                    value={n.slug}
                    onChange={(e) => patch({ slug: e.target.value.toLowerCase().replace(/\s+/g, "-") })}
                    className="input-mono"
                  />
                </Field>
                <Field label="Планета">
                  <Select value={n.planet} onChange={(e) => patch({ planet: e.target.value })}>
                    {PLANETS.map((p) => (
                      <option key={p.value} value={p.value}>
                        {p.label}
                      </option>
                    ))}
                    {!PLANETS.some((p) => p.value === n.planet) && <option value={n.planet}>{n.planet || "—"}</option>}
                  </Select>
                </Field>
                <Field label="Роль / статус">
                  <TextInput value={n.role || ""} onChange={(e) => patch({ role: e.target.value })} />
                </Field>
                <Field label="День рождения (текстом)">
                  <TextInput
                    value={n.birthdayText || ""}
                    onChange={(e) => patch({ birthdayText: e.target.value })}
                    placeholder="9 февраля"
                  />
                </Field>
                <Field label="Галактика / созвездие">
                  <TextInput value={n.galaxyName || ""} onChange={(e) => patch({ galaxyName: e.target.value })} />
                </Field>
                <Field label="Набор мебели">
                  <TextInput value={n.furnitureSet || ""} onChange={(e) => patch({ furnitureSet: e.target.value })} />
                </Field>
                <div className="flex flex-wrap content-end gap-2 pb-1">
                  <Checkbox label="NPC" checked={!!n.isNpc} onChange={(v) => patch({ isNpc: v })} />
                  <Checkbox label="Легендарный" checked={!!n.isLegendary} onChange={(v) => patch({ isLegendary: v })} />
                  <Checkbox label="Новый" checked={!!n.isNew} onChange={(v) => patch({ isNew: v })} />
                </div>
                <Field label="Иконка">
                  <ImageField value={n.icon || ""} onChange={(v) => patch({ icon: v })} token={token} note={false} />
                </Field>
                <Field label="Портрет (карточка)">
                  <ImageField value={n.image || ""} onChange={(v) => patch({ image: v })} token={token} note={false} />
                </Field>
                <Field label="Заставка профиля (splash)" className="sm:col-span-2">
                  <ImageField value={n.splash || ""} onChange={(v) => patch({ splash: v })} token={token} note={false} />
                </Field>
                <Field label="Что нравится (по одному в строке)" className="sm:col-span-2">
                  <TextArea
                    rows={4}
                    value={(n.likes || []).join("\n")}
                    onChange={(e) => patch({ likes: e.target.value.split("\n") })}
                  />
                </Field>
                <Field label="Что не нравится (по одному в строке)" className="sm:col-span-2">
                  <TextArea
                    rows={3}
                    value={(n.dislikes || []).join("\n")}
                    onChange={(e) => patch({ dislikes: e.target.value.split("\n") })}
                  />
                </Field>
                <div className="sm:col-span-2">
                  <span className="mb-1.5 block text-[12px] font-bold uppercase tracking-[0.08em] text-muted">
                    Любимые подарки
                  </span>
                  <GiftsEditor items={n.loves || []} onChange={(v) => patch({ loves: v })} token={token} />
                </div>
              </div>

              <HtmlEditor value={n.content || ""} onChange={(v) => patch({ content: v })} rows={16} />

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line pt-4">
                <Link
                  to={`/neighbors/${n.slug}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 text-[13px] font-bold text-primary hover:underline"
                >
                  Открыть профиль <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
                <div className="flex items-center gap-3">
                  <span className="text-[12px] text-muted">{dirty ? "Есть несохранённые изменения" : "Всё сохранено"}</span>
                  <SaveButton dirty={dirty} busy={busy} onSave={save} />
                </div>
              </div>
            </>
          ) : (
            <p className="py-10 text-center text-sm text-muted">Выберите соседа слева.</p>
          )}
        </section>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Collections                                                        */
/* ------------------------------------------------------------------ */

function CollectionsAdmin({ token, active }: { token: string; active: boolean }) {
  const { res, setRes, loading, error, load, dirty } = useResource<Record<string, Collection>>(
    "src/data/collections.json",
    token,
    active
  );
  const { busy, notice, setNotice, commit, fail } = useCommit(token);
  useUnsavedWarning(dirty);

  if (loading) return <Loading label="Загружаем коллекции из GitHub…" />;
  if (error) return <LoadError text={error} onRetry={load} />;
  if (!res) return null;

  const keys = Object.keys(res.data);
  const patch = (slug: string, p: Partial<Collection>) => {
    const cur = res.data[slug];
    if (!cur) return;
    setRes({ ...res, data: { ...res.data, [slug]: { ...cur, ...p } } });
  };
  const save = () => {
    for (const [slug, c] of Object.entries(res.data)) {
      if (!c.title.trim()) return fail(`Укажите название коллекции «${slug}».`);
      if (!c.description.trim()) return fail(`Укажите описание коллекции «${c.title}».`);
    }
    void commit("src/data/collections.json", res.data, "Коллекции: описания обновлены через админку", (out) =>
      setRes({ data: res.data, sha: out.sha, original: JSON.stringify(res.data) })
    );
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-[13px] text-muted">
          Коллекций: <b className="text-fg">{keys.length}</b>. Здесь меняются название, описание и иконка; сами предметы и
          секции — в JSON (добавляются скрапером).
        </p>
        <SaveButton dirty={dirty} busy={busy} onSave={save} />
      </div>
      {notice && <NoticeBar notice={notice} onClose={() => setNotice(null)} actionsUrl={actionsUrl()} />}

      <div className="grid gap-4 md:grid-cols-2">
        {keys.map((slug) => {
          const c = res.data[slug];
          return (
            <div key={slug} className="card space-y-3 p-5">
              <div className="flex items-center justify-between gap-2">
                <span className="chip font-mono">{slug}</span>
                <span className="text-[12px] font-semibold text-muted">{c.total} предметов</span>
              </div>
              <Field label="Название">
                <TextInput value={c.title} onChange={(e) => patch(slug, { title: e.target.value })} />
              </Field>
              <Field label="Описание">
                <TextArea rows={3} value={c.description} onChange={(e) => patch(slug, { description: e.target.value })} />
              </Field>
              <Field label="Иконка">
                <ImageField value={c.icon || ""} onChange={(v) => patch(slug, { icon: v })} token={token} note={false} />
              </Field>
            </div>
          );
        })}
      </div>
      <div className="flex justify-end">
        <SaveButton dirty={dirty} busy={busy} onSave={save} />
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Dashboard + page                                                   */
/* ------------------------------------------------------------------ */

const TABS = [
  { id: "articles", label: "Статьи", icon: FileText },
  { id: "promos", label: "Промокоды", icon: Ticket },
  { id: "updates", label: "Обновления", icon: Sparkles },
  { id: "info", label: "Инфо-страницы", icon: Info },
  { id: "neighbors", label: "Соседи", icon: Users },
  { id: "collections", label: "Коллекции", icon: Layers },
] as const;

type TabId = (typeof TABS)[number]["id"];

function Dashboard({
  token,
  access,
  onLogout,
}: {
  token: string;
  access: RepoAccess;
  onLogout: () => void;
}) {
  const [tab, setTab] = useState<TabId>("articles");
  const [visited, setVisited] = useState<Record<TabId, boolean>>({
    articles: false,
    promos: false,
    updates: false,
    info: false,
    neighbors: false,
    collections: false,
  });
  const { theme, toggle } = useTheme();

  useEffect(() => {
    setVisited((v) => (v[tab] ? v : { ...v, [tab]: true }));
  }, [tab]);

  return (
    <div className="mx-auto w-full max-w-7xl flex-1 px-4 pb-14 sm:px-6">
      <header className="glass sticky top-3 z-30 mb-6 flex flex-wrap items-center justify-between gap-3 rounded-[22px] px-4 py-3">
        <div className="flex items-center gap-3">
          <Link to="/" aria-label="На сайт">
            <Brand />
          </Link>
          <span className="hidden rounded-full border border-primary/30 bg-primary/10 px-2.5 py-1 text-[11px] font-bold uppercase tracking-[0.1em] text-primary sm:inline">
            Админка
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="mr-1 hidden text-[12px] font-semibold text-muted md:inline">
            {access.login} · <span className="font-mono">{access.repo}</span>
          </span>
          <Link to="/" className="btn btn-ghost btn-sm">
            <ArrowUpRight className="h-3.5 w-3.5" />
            На сайт
          </Link>
          <button type="button" className="btn btn-ghost btn-sm px-2.5" onClick={toggle} aria-label="Переключить тему">
            {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
          <button type="button" className="btn btn-ghost btn-sm" onClick={onLogout}>
            <LogOut className="h-3.5 w-3.5" />
            Выйти
          </button>
        </div>
      </header>

      <div className="mb-5 flex items-center gap-1.5 overflow-x-auto pb-1">
        {TABS.map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              type="button"
              className={cn("pill-tab inline-flex shrink-0 items-center gap-1.5", tab === t.id && "active")}
              onClick={() => setTab(t.id)}
            >
              <Icon className="h-3.5 w-3.5" />
              {t.label}
            </button>
          );
        })}
      </div>

      <div className={cn(tab !== "articles" && "hidden")}>
        <ArticlesAdmin token={token} active={visited.articles} />
      </div>
      <div className={cn(tab !== "promos" && "hidden")}>
        <PromosAdmin token={token} active={visited.promos} />
      </div>
      <div className={cn(tab !== "updates" && "hidden")}>
        <UpdatesAdmin token={token} active={visited.updates} />
      </div>
      <div className={cn(tab !== "info" && "hidden")}>
        <InfoAdmin token={token} active={visited.info} />
      </div>
      <div className={cn(tab !== "neighbors" && "hidden")}>
        <NeighborsAdmin token={token} active={visited.neighbors} />
      </div>
      <div className={cn(tab !== "collections" && "hidden")}>
        <CollectionsAdmin token={token} active={visited.collections} />
      </div>

      <p className="mt-8 text-center text-[12px] leading-relaxed text-muted">
        Правки сохраняются коммитами в <span className="font-mono">main</span> и попадают на сайт после автоматической сборки
        (1–2 минуты). Структурные данные (карта, галактики, тир-листы, ежедневные задания) редактируются в{" "}
        <a
          href="https://github.com/Memovoff/Memovoff.github.io/tree/main/src/data"
          target="_blank"
          rel="noreferrer"
          className="font-bold text-primary hover:underline"
        >
          src/data на GitHub ↗
        </a>
      </p>
    </div>
  );
}

export default function Admin() {
  usePageTitle("Админка");
  const [token, setToken] = useState<string | null>(null);
  const [access, setAccess] = useState<RepoAccess | null>(null);
  const [checking, setChecking] = useState(false);
  const [authError, setAuthError] = useState("");

  useEffect(() => {
    const meta = document.createElement("meta");
    meta.name = "robots";
    meta.content = "noindex,nofollow";
    document.head.appendChild(meta);
    return () => {
      meta.remove();
    };
  }, []);

  useEffect(() => {
    const stored = getStoredToken();
    if (!stored) return;
    let alive = true;
    setChecking(true);
    verifyToken(stored)
      .then((a) => {
        if (!alive) return;
        setToken(stored);
        setAccess(a);
      })
      .catch((e) => {
        if (!alive) return;
        clearStoredToken();
        setAuthError(errMessage(e));
      })
      .finally(() => {
        if (alive) setChecking(false);
      });
    return () => {
      alive = false;
    };
  }, []);

  if (checking) {
    return (
      <div className="flex flex-1 items-center justify-center py-24">
        <Loading label="Проверяем сохранённый доступ…" />
      </div>
    );
  }

  if (!token || !access) {
    return (
      <Login
        initialError={authError}
        onLogin={(t, a) => {
          setToken(t);
          setAccess(a);
          setAuthError("");
        }}
      />
    );
  }

  return (
    <Dashboard
      token={token}
      access={access}
      onLogout={() => {
        clearStoredToken();
        setToken(null);
        setAccess(null);
      }}
    />
  );
}
