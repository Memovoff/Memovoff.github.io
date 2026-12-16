import packed from "../data/search-index.json";
import { norm } from "./utils";

export type SearchEntry = {
  type: "Статья" | "Сосед" | "Коллекция" | "Рецепт" | "Промокод" | "Галактика" | "Обновление" | "Раздел";
  title: string;
  subtitle: string;
  to: string;
  icon?: string;
};

type PackedEntry = [type: string, title: string, subtitle: string, to: string, icon: string, extra: string];
const rawEntries = packed as unknown as PackedEntry[];

let cache: { text: string; entry: SearchEntry }[] | null = null;

export function buildSearchIndex() {
  if (cache) return cache;
  cache = rawEntries.map(([type, title, subtitle, to, icon, extra]) => {
    const entry: SearchEntry = { type: type as SearchEntry["type"], title, subtitle, to };
    if (icon) entry.icon = icon;
    return { entry, text: norm(`${title} ${subtitle} ${extra}`) };
  });
  return cache;
}

export function searchAll(query: string, limit = 60): SearchEntry[] {
  const q = norm(query);
  if (!q) return [];
  const words = q.split(/\s+/).filter(Boolean);
  const idx = buildSearchIndex();
  const scored: { score: number; entry: SearchEntry }[] = [];
  for (const it of idx) {
    if (!words.every((w) => it.text.includes(w))) continue;
    let score = 0;
    const t = norm(it.entry.title);
    if (t === q) score += 100;
    else if (t.startsWith(q)) score += 60;
    else if (t.includes(q)) score += 35;
    if (it.entry.type === "Статья" || it.entry.type === "Сосед" || it.entry.type === "Раздел") score += 8;
    scored.push({ score, entry: it.entry });
  }
  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, limit).map((s) => s.entry);
}
