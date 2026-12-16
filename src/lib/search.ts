import { collections, galaxies, neighbors, posts, promos, updates } from "./data";
import { norm, stripHtml } from "./utils";

export type SearchEntry = {
  type: "Статья" | "Сосед" | "Коллекция" | "Рецепт" | "Промокод" | "Галактика" | "Обновление" | "Раздел";
  title: string;
  subtitle: string;
  to: string;
  icon?: string;
};

let cache: { text: string; entry: SearchEntry }[] | null = null;

export function buildSearchIndex() {
  if (cache) return cache;
  const items: { text: string; entry: SearchEntry }[] = [];
  const add = (entry: SearchEntry, extra = "") => {
    items.push({ entry, text: norm(`${entry.title} ${entry.subtitle} ${extra}`) });
  };

  for (const p of posts) {
    add({ type: "Статья", title: p.title, subtitle: `${p.categories.join(", ")} · ${stripHtml(p.excerpt).slice(0, 90)}`, to: `/articles/${p.slug}`, icon: p.image }, p.excerpt);
  }
  for (const n of neighbors) {
    add({ type: "Сосед", title: n.name, subtitle: "Сосед Petit Planet", to: `/neighbors/${n.slug}`, icon: n.icon });
  }
  for (const g of galaxies) {
    add({ type: "Галактика", title: `Галактика ${g.title}`, subtitle: "Соседи, особенности и история", to: `/galaxies/${g.slug}`, icon: g.icon });
  }
  for (const c of Object.values(collections)) {
    for (const section of c.sections) {
      for (const item of section.items) {
        const name = item.cells[0] && /^\d{3}$/.test(item.cells[0]) ? item.cells[1] : item.cells[0];
        if (!name) continue;
        const searchTitle = name || item.cells.join(" ");
        const type: SearchEntry["type"] = c.slug === "recipes" ? "Рецепт" : "Коллекция";
        add(
          {
            type,
            title: name,
            subtitle: `${c.title}${section.name ? " · " + section.name : ""}`,
            to: `/${c.slug}?q=${encodeURIComponent(name)}`,
            icon: item.img || c.icon,
          },
          `${item.cells.join(" ")} ${section.name}`
        );
      }
    }
  }
  for (const p of promos) {
    add({ type: "Промокод", title: p.code, subtitle: p.rewards.map((r) => r.name).join(", ") || "Награда", to: "/promocodes", icon: p.rewards[0]?.img });
  }
  for (const u of updates) {
    const slug = u.href.replace(/\/$/, "").split("/").pop() || "";
    add(
      {
        type: "Обновление",
        title: `Версия ${u.version} — ${u.title}`,
        subtitle: u.date,
        to: slug && posts.some((p) => p.slug === slug) ? `/articles/${slug}` : "/updates",
        icon: u.image,
      },
      u.title
    );
  }
  const pages: SearchEntry[] = [
    { type: "Раздел", title: "Интерактивная карта", subtitle: "Инструмент", to: "/interactive-map" },
    { type: "Раздел", title: "Чек-лист соседей", subtitle: "Инструмент", to: "/checklist" },
    { type: "Раздел", title: "Ежедневный чек-лист", subtitle: "Инструмент", to: "/daily-checklist" },
    { type: "Раздел", title: "Тир-лист по популярности", subtitle: "Рейтинг соседей", to: "/tier-list-popular" },
    { type: "Раздел", title: "Тир-лист по полезности", subtitle: "Рейтинг соседей", to: "/tier-list-utility" },
    { type: "Раздел", title: "Подарки для соседей", subtitle: "Что любят соседи", to: "/neighbor-gifts" },
    { type: "Раздел", title: "Календарь дней рождения", subtitle: "Праздники соседей", to: "/neighbor-birthday" },
    { type: "Раздел", title: "Промокоды", subtitle: "Актуальные коды", to: "/promocodes" },
    { type: "Раздел", title: "Список обновлений", subtitle: "Версии игры", to: "/updates" },
    { type: "Раздел", title: "Коллекции", subtitle: "Все трекеры", to: "/collections" },
  ];
  pages.forEach((p) => add(p));
  cache = items;
  return items;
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
