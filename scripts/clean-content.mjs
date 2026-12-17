// Cleans legacy source-site links and mentions out of the data files.
// Run manually: node scripts/clean-content.mjs && node scripts/split-data.mjs
import { readFileSync, writeFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

const DATA = "src/data";

const read = (f) => JSON.parse(readFileSync(join(DATA, f), "utf8"));
const write = (f, data) => writeFileSync(join(DATA, f), JSON.stringify(data));

const posts = read("posts.json");
const neighbors = read("neighbors.json");

const postSlugs = new Set(posts.map((p) => p.slug));
const neighborSlugs = new Set(neighbors.map((n) => n.slug));
const ROUTES = {
  "all-neighbors": "/neighbors",
  "neighbor-gifts": "/neighbor-gifts",
  "neighbor-birthday": "/neighbor-birthday",
  "tier-list-popular": "/tier-list-popular",
  "tier-list-utility": "/tier-list-utility",
  checklist: "/checklist",
  "daily-checklist": "/daily-checklist",
  articles: "/articles",
  promocodes: "/promocodes",
  updates: "/updates",
  collections: "/collections",
  "interactive-map": "/interactive-map",
  tools: "/tools",
  galaxies: "/galaxies",
  recipes: "/recipes",
  furniture: "/furniture",
  outfits: "/outfits",
  crops: "/crops",
  flowers: "/flowers",
  fish: "/fish",
  insects: "/insects",
  "shore-dwellers": "/shore-dwellers",
  hexia: "/galaxies/hexia",
  taffeh: "/galaxies/taffeh",
  norvanya: "/galaxies/norvanya",
  pashah: "/galaxies/pashah",
  main: "/",
};

function resolveLegacyPath(url) {
  let path = url.replace(/^https?:\/\/(?:www\.)?petithub\.ru/i, "").split(/[?#]/)[0];
  const slug = path.replace(/^\/+|\/+$/g, "").split("/").pop() || "";
  if (!slug) return "/";
  if (neighborSlugs.has(slug)) return `/neighbors/${slug}`;
  if (postSlugs.has(slug)) return `/articles/${slug}`;
  if (ROUTES[slug]) return ROUTES[slug];
  return null;
}

function cleanHtml(html) {
  if (typeof html !== "string") return html;
  let s = html;

  // 1. Drop Telegram / Boosty promo blockquotes entirely
  s = s.replace(/<blockquote\b[^>]*>(?:(?!<\/blockquote>)[\s\S])*?(?:t\.me\/|boosty\.to\/|vk\.com\/)(?:(?!<\/blockquote>)[\s\S])*?<\/blockquote>/gi, "");

  // 2. Legacy site links: map to internal routes, otherwise unwrap to plain text
  s = s.replace(/<a\b([^>]*?)href=(["'])(https?:\/\/(?:www\.)?(?:petithub\.ru|t\.me|boosty\.to|vk\.com)[^"']*)\2([^>]*)>([\s\S]*?)<\/a>/gi, (_m, _pre, _q, url, _post, text) => {
    if (/petithub\.ru/i.test(url)) {
      const target = resolveLegacyPath(url);
      if (target) return `<a href="${target}">${text}</a>`;
    }
    return text;
  });

  // 3. Bare legacy hosts left in text
  s = s.replace(/<a\b[^>]*href=(["'])https?:\/\/(?:www\.)?petithub\.ru[^"']*\1[^>]*>([\s\S]*?)<\/a>/gi, "$2");

  return s;
}

const TEXT_RULES = [
  [/Petit\s*HUB/gi, "Планетарий"],
  [/PetitHub(?:\.ru)?/gi, "Планетарий"],
  [/Petit\s*Hub/gi, "Планетарий"],
  [/planetarium\.ru/gi, "Планетарий"],
];

function cleanString(s) {
  if (typeof s !== "string") return s;
  if (s.includes("<")) s = cleanHtml(s);
  for (const [re, to] of TEXT_RULES) s = s.replace(re, to);
  // "каталог Планетарий" → "каталог Планетария"
  s = s.replace(/каталог Планетарий/gi, "каталог Планетария");
  return s;
}

function walk(obj) {
  if (typeof obj === "string") return cleanString(obj);
  if (Array.isArray(obj)) return obj.map(walk);
  if (obj && typeof obj === "object") {
    const out = {};
    for (const [k, v] of Object.entries(obj)) out[k] = walk(v);
    return out;
  }
  return obj;
}

const FILES = [
  "posts.json",
  "neighbors.json",
  "collections.json",
  "promocodes.json",
  "updates.json",
  "galaxies.json",
  "map.json",
  "gifts.json",
  "birthdays.json",
  "daily.json",
  "checklist.json",
  "tier-popular.json",
  "tier-utility.json",
];

let changed = 0;
for (const f of FILES) {
  let data = read(f);
  const before = JSON.stringify(data);

  if (f === "updates.json") {
    data = data.map((u) => {
      const slug = String(u.href || "").replace(/\/$/, "").split("/").pop() || "";
      if (postSlugs.has(slug)) return { ...u, href: `/articles/${slug}` };
      return { ...u, href: u.href && u.href.startsWith("http") ? "/updates" : u.href };
    });
  }
  if (f === "map.json") {
    data = walk(data);
    for (const z of data.zones || []) {
      for (const n of z.neighbors || []) {
        const slug = String(n.url || "").replace(/\/$/, "").split("/").pop() || "";
        n.url = `/neighbors/${slug}`;
      }
      for (const isl of z.islands || []) {
        for (const n of isl.neighbors || []) {
          if (n && n.url) {
            const slug = String(n.url).replace(/\/$/, "").split("/").pop() || "";
            n.url = `/neighbors/${slug}`;
          }
        }
      }
    }
  } else {
    data = walk(data);
  }

  // map.json: resolve legacy urls that walk() wouldn't touch (walk keeps urls as-is; handled above)
  const after = JSON.stringify(data);
  if (after !== before) {
    write(f, data);
    changed++;
    console.log("cleaned:", f);
  }
}

// Sanity: report anything left in the cleaned files
const leftover = /petithub|Petit\s*HUB|PetitHub|t\.me\/|boosty|vk\.com/i;
for (const f of FILES) {
  const s = readFileSync(join(DATA, f), "utf8");
  const m = s.match(new RegExp(leftover.source, "gi"));
  if (m) console.log("  leftover in", f, "→", [...new Set(m)].join(", "), "x" + m.length);
}
console.log("done, changed files:", changed);
