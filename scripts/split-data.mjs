// Splits the large scraped JSON files into small, lazy-loadable pieces:
//  - posts-lite.json + post-content/<slug>.json
//  - neighbors-lite.json + neighbor-content/<slug>.json
//  - collections-meta.json + collection/<slug>.json
//  - search-index.json (prebuilt compact search index)
// Run automatically at the end of `npm run scrape`, or manually: `node scripts/split-data.mjs`.
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const DATA = join(here, "..", "src", "data");

const read = (f) => JSON.parse(readFileSync(join(DATA, f), "utf8"));
const write = (f, data) => {
  const p = join(DATA, f);
  mkdirSync(dirname(p), { recursive: true });
  writeFileSync(p, JSON.stringify(data));
};

const stripHtml = (html) => String(html || "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
const readingTime = (html) =>
  Math.max(1, Math.round(String(html || "").replace(/<[^>]+>/g, " ").split(/\s+/).filter(Boolean).length / 180));

export function splitData() {
  const posts = read("posts.json");
  const neighbors = read("neighbors.json");
  const collections = read("collections.json");
  const promos = read("promocodes.json");
  const updates = read("updates.json");
  const galaxies = read("galaxies.json");

  /* posts: list metadata + per-article content */
  rmSync(join(DATA, "post-content"), { recursive: true, force: true });
  const postsLite = posts.map((p) => {
    const { content, ...rest } = p;
    write(`post-content/${p.slug}.json`, content || "");
    return { ...rest, readMin: readingTime(content || "") };
  });
  write("posts-lite.json", postsLite);

  /* neighbors: list metadata + per-neighbor content */
  rmSync(join(DATA, "neighbor-content"), { recursive: true, force: true });
  const neighborsLite = neighbors.map((n) => {
    const { content, ...rest } = n;
    write(`neighbor-content/${n.slug}.json`, content || "");
    return rest;
  });
  write("neighbors-lite.json", neighborsLite);

  /* collections: catalog metadata + per-collection data */
  rmSync(join(DATA, "collection"), { recursive: true, force: true });
  const meta = [];
  for (const c of Object.values(collections)) {
    write(`collection/${c.slug}.json`, c);
    meta.push({ slug: c.slug, title: c.title, description: c.description, icon: c.icon, color: c.color, total: c.total });
  }
  write("collections-meta.json", meta);

  /* prebuilt search index: [type, title, subtitle, to, icon, extra] */
  const index = [];
  const add = (type, title, subtitle, to, icon, extra = "") => index.push([type, title, subtitle, to, icon || "", extra]);
  for (const p of posts) {
    add(
      "Статья",
      p.title,
      `${p.categories.join(", ")} · ${stripHtml(p.excerpt).slice(0, 90)}`,
      `/articles/${p.slug}`,
      p.image,
      p.excerpt
    );
  }
  for (const n of neighbors) add("Сосед", n.name, "Сосед Petit Planet", `/neighbors/${n.slug}`, n.icon);
  for (const g of galaxies) {
    add("Галактика", `Галактика ${g.title}`, "Соседи, особенности и история", `/galaxies/${g.slug}`, g.icon);
  }
  for (const c of Object.values(collections)) {
    for (const section of c.sections || []) {
      for (const item of section.items || []) {
        const name = item.cells[0] && /^\d{3}$/.test(item.cells[0]) ? item.cells[1] : item.cells[0];
        if (!name) continue;
        add(
          c.slug === "recipes" ? "Рецепт" : "Коллекция",
          name,
          `${c.title}${section.name ? " · " + section.name : ""}`,
          `/${c.slug}?q=${encodeURIComponent(name)}`,
          c.slug === "recipes" ? item.img || c.icon : c.icon,
          `${item.cells.filter((cell) => cell && cell !== name).join(" ")} ${section.name || ""}`.trim()
        );
      }
    }
  }
  for (const p of promos) {
    add("Промокод", p.code, p.rewards.map((r) => r.name).join(", ") || "Награда", "/promocodes", p.rewards[0]?.img);
  }
  for (const u of updates) {
    const slug = u.href.replace(/\/$/, "").split("/").pop() || "";
    add(
      "Обновление",
      `Версия ${u.version} — ${u.title}`,
      u.date,
      slug && posts.some((p) => p.slug === slug) ? `/articles/${slug}` : "/updates",
      u.image,
      u.title
    );
  }
  const sections = [
    ["Интерактивная карта", "Инструмент", "/interactive-map"],
    ["Чек-лист соседей", "Инструмент", "/checklist"],
    ["Ежедневный чек-лист", "Инструмент", "/daily-checklist"],
    ["Тир-лист по популярности", "Рейтинг соседей", "/tier-list-popular"],
    ["Тир-лист по полезности", "Рейтинг соседей", "/tier-list-utility"],
    ["Подарки для соседей", "Что любят соседи", "/neighbor-gifts"],
    ["Календарь дней рождения", "Праздники соседей", "/neighbor-birthday"],
    ["Промокоды", "Актуальные коды", "/promocodes"],
    ["Список обновлений", "Версии игры", "/updates"],
    ["Коллекции", "Все трекеры", "/collections"],
  ];
  for (const [title, subtitle, to] of sections) add("Раздел", title, subtitle, to);
  write("search-index.json", index);

  return {
    posts: postsLite.length,
    neighbors: neighborsLite.length,
    collections: meta.length,
    search: index.length,
  };
}

if (process.argv[1]?.replace(/\\/g, "/").endsWith("/scripts/split-data.mjs")) {
  const r = splitData();
  console.log("split ok:", JSON.stringify(r));
}
