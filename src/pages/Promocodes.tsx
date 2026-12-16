import { useMemo, useState } from "react";
import { Check, Clock, Copy, Gift, Info, Ticket } from "lucide-react";
import { promos } from "../lib/data/promos";
import { cn, formatDateRu, formatTimeLeft, useNow, usePageTitle } from "../lib/utils";
import { PageHeader } from "../components/ui";
import SmartImage from "../components/SmartImage";

const U = "https://petithub.ru/wp-content/uploads";

function CopyButton({ code, className }: { code: string; className?: string }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = code;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand("copy");
      } catch {
        /* ignore */
      }
      document.body.removeChild(ta);
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };
  return (
    <button type="button" onClick={copy} className={cn("btn btn-sm", copied && "border-[#3ddc97]/50 bg-[#3ddc97]/15 text-[#8af0c4]", className)}>
      {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
      {copied ? "Скопировано" : "Копировать"}
    </button>
  );
}

export default function Promocodes() {
  usePageTitle("Промокоды");
  const now = useNow(1000);

  const { active, expired } = useMemo(() => {
    const active: typeof promos = [];
    const expired: typeof promos = [];
    for (const p of promos) {
      const left = new Date(p.expiry).getTime() - now;
      if (p.expired || left <= 0) expired.push(p);
      else active.push(p);
    }
    active.sort((a, b) => +new Date(a.expiry) - +new Date(b.expiry));
    expired.sort((a, b) => +new Date(b.expiry) - +new Date(a.expiry));
    return { active, expired };
  }, [now]);

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 sm:py-10">
      <PageHeader
        eyebrow="Бонусы"
        title="Актуальные промокоды Petit Planet"
        description="Рабочие коды для получения внутриигровых наград. Скопируйте код и активируйте его в игре. Следите за таймером: у каждого кода свой срок действия."
        icon={<img src={`${U}/2026/05/serendipity_gift_box_icon.webp`} alt="" className="h-full w-full object-contain" />}
      >
        <div className="flex flex-wrap gap-3 text-[13px] font-bold">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#3ddc97]/40 bg-[#3ddc97]/12 px-3.5 py-1.5 text-[#8af0c4]">
            <span className="h-2 w-2 rounded-full bg-[#3ddc97]" /> Активных: {active.length}
          </span>
          <span className="inline-flex items-center gap-2 rounded-full border border-line bg-white/5 px-3.5 py-1.5 text-muted">
            <Clock className="h-3.5 w-3.5" /> Истёкших: {expired.length}
          </span>
        </div>
      </PageHeader>

      {active.length === 0 ? (
        <div className="card p-10 text-center">
          <div className="text-4xl">🎟️</div>
          <h3 className="mt-3 font-display text-lg font-bold">Сейчас активных промокодов нет</h3>
          <p className="mt-1.5 text-sm text-muted">Загляните позже — новые коды появляются с обновлениями и событиями.</p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {active.map((p) => {
            const left = new Date(p.expiry).getTime() - now;
            const soon = left < 3 * 86400_000;
            return (
              <article key={p.code} className="card relative flex flex-col overflow-hidden p-5">
                <div className="pointer-events-none absolute -right-12 -top-12 h-36 w-36 rounded-full bg-[#f5b942]/20 blur-3xl" />
                <div className="relative flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[#3ddc97]/40 bg-[#3ddc97]/12 px-2.5 py-1 text-[11px] font-extrabold uppercase tracking-wider text-[#8af0c4]">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#3ddc97]" /> Активен
                  </span>
                  <span
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11.5px] font-bold",
                      soon ? "border-[#ff8a3d]/45 bg-[#ff8a3d]/12 text-[#ffb16e]" : "border-line bg-white/5 text-muted"
                    )}
                  >
                    <Clock className="h-3 w-3" /> {formatTimeLeft(left)}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={async () => {
                    try {
                      await navigator.clipboard.writeText(p.code);
                    } catch {
                      /* ignore */
                    }
                  }}
                  className="relative mt-4 w-full rounded-2xl border border-dashed border-[#f5b942]/45 bg-[#f5b942]/[0.08] px-4 py-3.5 text-center transition-colors hover:bg-[#f5b942]/[0.14]"
                  title="Нажмите, чтобы скопировать код"
                >
                  <span className="block font-mono text-xl font-extrabold tracking-[0.12em] text-[#ffd27a]">{p.code}</span>
                </button>

                <div className="relative mt-4 flex-1">
                  <div className="mb-2 flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-[0.12em] text-muted">
                    <Gift className="h-3.5 w-3.5 text-pink" /> Награды
                  </div>
                  <ul className="space-y-2">
                    {p.rewards.map((r, i) => (
                      <li key={i} className="flex items-center gap-3 rounded-xl border border-line bg-white/[0.03] p-2 pr-3">
                        <SmartImage src={r.img} alt={r.name} className="h-10 w-10 shrink-0 rounded-lg border border-line" imgClassName="object-contain p-1" />
                        <span className="text-[13px] font-bold leading-snug">{r.name}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="relative mt-4 flex items-center justify-between gap-2 border-t border-line pt-3.5">
                  <span className="text-[11.5px] font-semibold leading-snug text-muted">
                    Действует до
                    <br />
                    <span className="text-fg/85">{formatDateRu(p.expiry, { withTime: true })}</span>
                  </span>
                  <CopyButton code={p.code} />
                </div>
              </article>
            );
          })}
        </div>
      )}

      <div className="mt-6 flex items-start gap-2.5 rounded-2xl border border-line bg-white/[0.03] p-4 text-[13px] leading-relaxed text-muted">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
        <p>
          Промокод вводится в игре в соответствующем разделе меню. Если код не активируется — проверьте срок действия и
          правильность написания (без пробелов). Один код можно активировать один раз на аккаунт.
        </p>
      </div>

      {expired.length > 0 && (
        <section className="mt-10">
          <h2 className="mb-4 flex items-center gap-2 font-display text-xl font-bold text-muted">
            <Ticket className="h-5 w-5" /> Истёкшие промокоды
          </h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {expired.map((p) => (
              <div key={p.code} className="card flex items-center gap-3 p-4 opacity-60">
                <div className="grid h-10 w-10 shrink-0 place-items-center overflow-hidden rounded-xl border border-line bg-surface-2">
                  {p.rewards[0]?.img ? <img src={p.rewards[0].img} alt="" className="h-full w-full object-contain p-1" loading="lazy" /> : <Ticket className="h-4 w-4 text-muted" />}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="font-mono text-[14px] font-bold tracking-wide line-through">{p.code}</div>
                  <div className="truncate text-[11.5px] text-muted">
                    {p.rewards.map((r) => r.name).join(", ") || "Награда"} · до {formatDateRu(p.expiry)}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
