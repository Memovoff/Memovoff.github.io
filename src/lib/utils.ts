import { useEffect, useState } from "react";

export function cn(...parts: Array<string | false | null | undefined>) {
  return parts.filter(Boolean).join(" ");
}

const MONTHS_GEN = [
  "января", "февраля", "марта", "апреля", "мая", "июня",
  "июля", "августа", "сентября", "октября", "ноября", "декабря",
];
const MONTHS_NOM = [
  "Январь", "Февраль", "Март", "Апрель", "Май", "Июнь",
  "Июль", "Август", "Сентябрь", "Октябрь", "Ноябрь", "Декабрь",
];

export function formatDateRu(iso: string, opts: { withTime?: boolean } = {}) {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  const base = `${d.getDate()} ${MONTHS_GEN[d.getMonth()]} ${d.getFullYear()}`;
  if (!opts.withTime) return base;
  const hh = String(d.getHours()).padStart(2, "0");
  const mm = String(d.getMinutes()).padStart(2, "0");
  return `${base}, ${hh}:${mm}`;
}

export function monthName(month: number) {
  return MONTHS_NOM[month - 1] || "";
}

export function plural(n: number, forms: [string, string, string]) {
  const abs = Math.abs(n) % 100;
  const last = abs % 10;
  if (abs > 10 && abs < 20) return forms[2];
  if (last > 1 && last < 5) return forms[1];
  if (last === 1) return forms[0];
  return forms[2];
}

export function readingTime(html: string) {
  const words = html.replace(/<[^>]+>/g, " ").split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 180));
}

export function stripHtml(html: string) {
  return html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
}

export function norm(s: string) {
  return s.toLowerCase().replace(/ё/g, "е").trim();
}

/** Days until next occurrence of a birthday (0 = today). */
export function daysUntilBirthday(month: number, day: number, now = new Date()) {
  if (!month || !day) return 9999;
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  let next = new Date(now.getFullYear(), month - 1, day);
  if (next < today) next = new Date(now.getFullYear() + 1, month - 1, day);
  return Math.round((next.getTime() - today.getTime()) / 86400000);
}

/** Milliseconds until the next HH:00 Moscow time (UTC+3). */
export function msUntilMskHour(hour: number, now = new Date()) {
  const msk = new Date(now.getTime() + 3 * 3600_000);
  const target =
    Date.UTC(msk.getUTCFullYear(), msk.getUTCMonth(), msk.getUTCDate(), hour, 0, 0) - 3 * 3600_000;
  const next = target > now.getTime() ? target : target + 86400_000;
  return next - now.getTime();
}

/** Day key that changes at HH:00 Moscow time (UTC+3). */
export function mskCycleKey(hour = 0, now = new Date()) {
  const shifted = new Date(now.getTime() + 3 * 3600_000 - hour * 3600_000);
  return shifted.toISOString().slice(0, 10);
}

export function useNow(intervalMs = 1000) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), intervalMs);
    return () => window.clearInterval(id);
  }, [intervalMs]);
  return now;
}

export function formatCountdown(ms: number) {
  const total = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  return { h, m, s };
}

export function fmt2(n: number) {
  return String(n).padStart(2, "0");
}

export function formatTimeLeft(ms: number) {
  if (ms <= 0) return "истёк";
  const d = Math.floor(ms / 86400000);
  const h = Math.floor((ms % 86400000) / 3600000);
  const m = Math.floor((ms % 3600000) / 60000);
  if (d > 0) return `${d} ${plural(d, ["день", "дня", "дней"])} ${h} ч`;
  if (h > 0) return `${h} ч ${m} мин`;
  return `${Math.max(1, m)} мин`;
}

export function useLocalStorageState<T>(key: string, initial: T | (() => T)) {
  const [value, setValue] = useState<T>(() => {
    try {
      const raw = localStorage.getItem(key);
      if (raw != null) return JSON.parse(raw) as T;
    } catch {
      /* ignore */
    }
    return typeof initial === "function" ? (initial as () => T)() : initial;
  });
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      /* ignore */
    }
  }, [key, value]);
  return [value, setValue] as const;
}

export function useTheme() {
  const [theme, setTheme] = useState<"dark" | "light">(() => {
    try {
      const attr = document.documentElement.getAttribute("data-theme");
      if (attr === "light" || attr === "dark") return attr;
      const t = localStorage.getItem("ph2-theme");
      if (t === "light" || t === "dark") return t;
      if (window.matchMedia?.("(prefers-color-scheme: dark)").matches) return "dark";
    } catch {
      /* ignore */
    }
    return "light";
  });
  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", theme === "dark" ? "#000000" : "#f5f5f7");
    try {
      localStorage.setItem("ph2-theme", theme);
    } catch {
      /* ignore */
    }
  }, [theme]);
  return { theme, toggle: () => setTheme((t) => (t === "dark" ? "light" : "dark")) };
}

export function usePageTitle(title?: string) {
  useEffect(() => {
    document.title = title ? `${title} — Планетарий` : "Планетарий — гид по Petit Planet";
  }, [title]);
}

export type Accent = "violet" | "sky" | "teal" | "amber" | "mint" | "pink" | "orange" | "green" | "lime" | "slate" | "iris" | "azure" | "ok" | "rose" | "coral" | "primary";

type AccentStyle = { text: string; bg: string; border: string; glow: string; dot: string };

const acc = (name: "iris" | "sky" | "azure" | "teal" | "amber" | "mint" | "pink" | "rose" | "coral" | "ok" | "slate" | "primary"): AccentStyle => {
  const table: Record<string, AccentStyle> = {
    iris: { text: "text-iris", bg: "bg-iris/12", border: "border-iris/30", glow: "from-iris/25", dot: "bg-iris" },
    sky: { text: "text-sky", bg: "bg-sky/12", border: "border-sky/30", glow: "from-sky/25", dot: "bg-sky" },
    azure: { text: "text-azure", bg: "bg-azure/12", border: "border-azure/30", glow: "from-azure/25", dot: "bg-azure" },
    teal: { text: "text-teal", bg: "bg-teal/12", border: "border-teal/30", glow: "from-teal/25", dot: "bg-teal" },
    amber: { text: "text-amber", bg: "bg-amber/12", border: "border-amber/30", glow: "from-amber/25", dot: "bg-amber" },
    mint: { text: "text-mint", bg: "bg-mint/12", border: "border-mint/30", glow: "from-mint/25", dot: "bg-mint" },
    pink: { text: "text-pink", bg: "bg-pink/12", border: "border-pink/30", glow: "from-pink/25", dot: "bg-pink" },
    rose: { text: "text-rose", bg: "bg-rose/12", border: "border-rose/30", glow: "from-rose/25", dot: "bg-rose" },
    coral: { text: "text-coral", bg: "bg-coral/12", border: "border-coral/30", glow: "from-coral/25", dot: "bg-coral" },
    ok: { text: "text-ok", bg: "bg-ok/12", border: "border-ok/30", glow: "from-ok/25", dot: "bg-ok" },
    slate: { text: "text-slate", bg: "bg-slate/12", border: "border-slate/30", glow: "from-slate/25", dot: "bg-slate" },
    primary: { text: "text-primary", bg: "bg-primary/12", border: "border-primary/30", glow: "from-primary/25", dot: "bg-primary" },
  };
  return table[name];
};

export const accentStyles: Record<string, AccentStyle> = {
  violet: acc("iris"),
  iris: acc("iris"),
  sky: acc("sky"),
  azure: acc("azure"),
  teal: acc("teal"),
  amber: acc("amber"),
  mint: acc("mint"),
  pink: acc("pink"),
  rose: acc("rose"),
  orange: acc("coral"),
  coral: acc("coral"),
  green: acc("ok"),
  lime: acc("ok"),
  ok: acc("ok"),
  slate: acc("slate"),
  primary: acc("primary"),
};

export function accent(name: string) {
  return accentStyles[name] || accentStyles.violet;
}
