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
      const t = localStorage.getItem("ph2-theme");
      if (t === "light" || t === "dark") return t;
    } catch {
      /* ignore */
    }
    return "dark";
  });
  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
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
    document.title = title ? `${title} — Petit HUB` : "Petit HUB — база знаний по игре Petit Planet";
  }, [title]);
}

export type Accent = "violet" | "sky" | "teal" | "amber" | "mint" | "pink" | "orange" | "green" | "lime" | "slate";

export const accentStyles: Record<string, { text: string; bg: string; border: string; glow: string; dot: string }> = {
  violet: { text: "text-[#b7a6ff]", bg: "bg-[#8b6cff]/15", border: "border-[#8b6cff]/35", glow: "from-[#8b6cff]/30", dot: "bg-[#8b6cff]" },
  sky: { text: "text-[#7fd6ff]", bg: "bg-[#4cb8ff]/15", border: "border-[#4cb8ff]/35", glow: "from-[#4cb8ff]/30", dot: "bg-[#4cb8ff]" },
  teal: { text: "text-[#6ee7c8]", bg: "bg-[#2dd4bf]/15", border: "border-[#2dd4bf]/35", glow: "from-[#2dd4bf]/30", dot: "bg-[#2dd4bf]" },
  amber: { text: "text-[#ffd27a]", bg: "bg-[#f5b942]/15", border: "border-[#f5b942]/35", glow: "from-[#f5b942]/30", dot: "bg-[#f5b942]" },
  mint: { text: "text-[#8af0c4]", bg: "bg-[#3ddc97]/15", border: "border-[#3ddc97]/35", glow: "from-[#3ddc97]/30", dot: "bg-[#3ddc97]" },
  pink: { text: "text-[#ffa6d6]", bg: "bg-[#ff77c2]/15", border: "border-[#ff77c2]/35", glow: "from-[#ff77c2]/30", dot: "bg-[#ff77c2]" },
  orange: { text: "text-[#ffb16e]", bg: "bg-[#ff8a3d]/15", border: "border-[#ff8a3d]/35", glow: "from-[#ff8a3d]/30", dot: "bg-[#ff8a3d]" },
  green: { text: "text-[#9be87a]", bg: "bg-[#6fd44a]/15", border: "border-[#6fd44a]/35", glow: "from-[#6fd44a]/30", dot: "bg-[#6fd44a]" },
  lime: { text: "text-[#c9f07a]", bg: "bg-[#a3d94b]/15", border: "border-[#a3d94b]/35", glow: "from-[#a3d94b]/30", dot: "bg-[#a3d94b]" },
  slate: { text: "text-[#aab6d3]", bg: "bg-[#8fa0c7]/15", border: "border-[#8fa0c7]/35", glow: "from-[#8fa0c7]/25", dot: "bg-[#8fa0c7]" },
};

export function accent(name: string) {
  return accentStyles[name] || accentStyles.violet;
}
