import { useMemo } from "react";
import { CalendarCheck2, Check, Clock, Gamepad2, Globe, RotateCcw } from "lucide-react";
import { dailyTasks } from "../lib/data/daily";
import type { DailyTask } from "../lib/types";
import {
  cn,
  fmt2,
  formatCountdown,
  mskCycleKey,
  msUntilMskHour,
  useLocalStorageState,
  useNow,
  usePageTitle,
} from "../lib/utils";
import { PageHeader, ProgressBar } from "../components/ui";
import ContentHtml from "../components/ContentHtml";

const U = "https://petithub.ru/wp-content/uploads";
const CHECKLIST_RESET_HOUR = 8; // checklist resets daily at 08:00 MSK
const SERVER_RESET_HOUR = 6; // game server reset at 06:00 MSK

type DailyState = { cycle: string; done: Record<string, boolean> };

function TaskList({
  title,
  subtitle,
  icon,
  tasks,
  done,
  onToggle,
}: {
  title: string;
  subtitle: string;
  icon: React.ReactNode;
  tasks: DailyTask[];
  done: Record<string, boolean>;
  onToggle: (id: string) => void;
}) {
  const count = tasks.filter((t) => done[t.id]).length;
  return (
    <section className="card flex flex-col p-5 sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl border border-line bg-white/5 text-primary">{icon}</span>
          <div>
            <h2 className="font-display text-lg font-bold leading-tight sm:text-xl">{title}</h2>
            <p className="mt-1 text-[12.5px] font-semibold text-muted">{subtitle}</p>
          </div>
        </div>
        <span className="shrink-0 rounded-full border border-line bg-white/5 px-2.5 py-1 text-[12px] font-bold text-muted">
          {count} / {tasks.length}
        </span>
      </div>
      <ProgressBar value={count} total={tasks.length} tone={tasks.length > 0 && count === tasks.length ? "mint" : "primary"} className="mt-4" />
      <ul className="mt-4 space-y-2">
        {tasks.map((t) => {
          const isDone = !!done[t.id];
          return (
            <li key={t.id}>
              <button
                type="button"
                onClick={() => onToggle(t.id)}
                aria-pressed={isDone}
                className={cn(
                  "flex w-full items-start gap-3 rounded-2xl border p-3 text-left transition-all",
                  isDone ? "border-[#3ddc97]/45 bg-[#3ddc97]/[0.07]" : "border-line bg-white/[0.03] hover:border-line-strong hover:bg-white/[0.06]"
                )}
              >
                <span
                  className={cn(
                    "mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full border-2 transition-colors",
                    isDone ? "border-[#3ddc97] bg-[#3ddc97] text-[#06281d]" : "border-line-strong text-transparent"
                  )}
                >
                  <Check className="h-3.5 w-3.5" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className={cn("block text-[14px] font-bold leading-snug", isDone && "text-fg/70 line-through decoration-fg/40")}>{t.title}</span>
                  {t.description && (
                    <ContentHtml
                      html={t.description}
                      className={cn("mt-1.5 text-[12.5px] leading-relaxed text-muted [&_a]:font-semibold [&_a]:text-primary [&_a]:underline [&_a]:underline-offset-2 hover:[&_a]:text-accent", isDone && "opacity-70")}
                    />
                  )}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export default function DailyChecklist() {
  usePageTitle("Ежедневный чек-лист");
  const now = useNow(1000);
  const date = new Date(now);
  const cycle = mskCycleKey(CHECKLIST_RESET_HOUR, date);
  const [state, setState] = useLocalStorageState<DailyState>("ph2-daily-checklist", { cycle, done: {} });
  const done = state.cycle === cycle ? state.done : {};

  const checklistLeft = msUntilMskHour(CHECKLIST_RESET_HOUR, date);
  const serverLeft = msUntilMskHour(SERVER_RESET_HOUR, date);
  const cl = formatCountdown(checklistLeft);
  const sv = formatCountdown(serverLeft);

  const gameTasks = useMemo(() => dailyTasks.filter((t) => t.category === "game"), []);
  const siteTasks = useMemo(() => dailyTasks.filter((t) => t.category !== "game"), []);

  const doneCount = dailyTasks.filter((t) => done[t.id]).length;
  const pct = dailyTasks.length ? Math.round((doneCount / dailyTasks.length) * 100) : 0;

  const toggle = (id: string) => {
    setState((prev) => {
      const base = prev.cycle === cycle ? { ...prev.done } : {};
      if (base[id]) delete base[id];
      else base[id] = true;
      return { cycle, done: base };
    });
  };

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <PageHeader
        eyebrow="Инструмент"
        title="Ежедневный чек-лист"
        description="Отмечайте выполненные ежедневные задания в игре и на сайте. Прогресс сохраняется в браузере и автоматически сбрасывается каждый день в 08:00 по МСК."
        icon={<img src={`${U}/2026/08/b108aa56-6d04-4fe7-951a-016e528da7cc.webp`} alt="" className="h-full w-full object-contain" />}
      >
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-2xl border border-line bg-white/[0.03] p-4">
            <div className="flex items-center justify-between gap-2 text-[12px] font-bold uppercase tracking-wider text-muted">
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5 text-accent" /> Чек-лист сбросится через
              </span>
              <span className="text-[10.5px] text-muted/80">08:00 МСК</span>
            </div>
            <div className="mt-1.5 font-mono text-2xl font-extrabold tabular-nums text-fg">
              {fmt2(cl.h)}:{fmt2(cl.m)}:{fmt2(cl.s)}
            </div>
          </div>
          <div className="rounded-2xl border border-line bg-white/[0.03] p-4">
            <div className="flex items-center justify-between gap-2 text-[12px] font-bold uppercase tracking-wider text-muted">
              <span className="inline-flex items-center gap-1.5">
                <Gamepad2 className="h-3.5 w-3.5 text-sky" /> Сброс сервера (Европа) через
              </span>
              <span className="text-[10.5px] text-muted/80">06:00 МСК</span>
            </div>
            <div className="mt-1.5 font-mono text-2xl font-extrabold tabular-nums text-fg">
              {fmt2(sv.h)}:{fmt2(sv.m)}:{fmt2(sv.s)}
            </div>
          </div>
        </div>
      </PageHeader>

      {/* progress */}
      <div className="card mb-6 flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="w-full max-w-xl">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <span className="text-sm font-bold">
              Выполнено сегодня: <span className="text-primary">{doneCount}</span> / {dailyTasks.length}
              <span className="ml-1.5 text-muted">({pct}%)</span>
            </span>
            {doneCount > 0 && (
              <button
                type="button"
                onClick={() => setState({ cycle, done: {} })}
                className="inline-flex items-center gap-1 text-[12px] font-bold text-muted hover:text-danger"
              >
                <RotateCcw className="h-3.5 w-3.5" /> Сбросить всё
              </button>
            )}
          </div>
          <ProgressBar value={doneCount} total={dailyTasks.length} tone={pct === 100 ? "mint" : "primary"} className="mt-2.5" />
        </div>
        {pct === 100 && (
          <div className="inline-flex items-center gap-2 rounded-2xl border border-[#3ddc97]/45 bg-[#3ddc97]/12 px-4 py-2.5 text-[13px] font-bold text-[#8af0c4]">
            <CalendarCheck2 className="h-4 w-4" /> Все задания выполнены!
          </div>
        )}
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <TaskList
          title="Ежедневные задания в игре"
          subtitle="Что стоит успеть сделать в Petit Planet за игровой день"
          icon={<Gamepad2 className="h-5 w-5" />}
          tasks={gameTasks}
          done={done}
          onToggle={toggle}
        />
        <TaskList
          title="Ежедневные задания на сайте"
          subtitle="Новые промокоды, голосования и пополнение коллекций"
          icon={<Globe className="h-5 w-5" />}
          tasks={siteTasks}
          done={done}
          onToggle={toggle}
        />
      </div>
    </div>
  );
}
