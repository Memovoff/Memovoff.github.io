import * as cheerio from "cheerio";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

const BASE = "https://petithub.ru";
const OUT = path.resolve("src/data");
const UA = { "user-agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/126 Safari/537.36" };

const log = (...a) => console.log("[scrape]", ...a);

async function fetchText(url, opts = {}) {
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const r = await fetch(url, { headers: { ...UA, ...(opts.headers || {}) }, ...opts });
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      return await r.text();
    } catch (e) {
      if (attempt === 3) throw e;
      await new Promise((res) => setTimeout(res, 800 * attempt));
    }
  }
}
async function fetchJson(url, opts = {}) {
  return JSON.parse(await fetchText(url, opts));
}

function stripTags(html = "") {
  const $ = cheerio.load(`<div id="x">${html}</div>`);
  return $("#x").text().replace(/\s+/g, " ").trim();
}
function decodeEntities(s = "") {
  return cheerio.load(`<span>${s}</span>`)("span").text();
}
const abs = (u = "") => {
  u = (u || "").trim();
  if (!u || u.startsWith("data:")) return "";
  if (u.startsWith("//")) return "https:" + u;
  if (u.startsWith("/")) return BASE + u;
  return u;
};
const slugFromUrl = (u = "") => (u.match(/petithub\.ru\/([^/?#]+)\/?/) || [])[1] || "";

/* ------------------------------------------------------------------ */
/* Content cleanup for WP rendered HTML                                */
/* ------------------------------------------------------------------ */
function cleanContent(html, knownPostSlugs, knownNeighborSlugs) {
  if (!html) return "";
  const $ = cheerio.load(`<div id="root">${html}</div>`);
  const $root = $("#root");
  $root.find("script,style,iframe,noscript,ins,.article-ad,.desktop-ad,.mobile-ad,.petit-ad-block,.banner-link,.banner-block,.consent-banner,link,meta").remove();
  $root.find("a[href*='/go/']").remove();
  $root.find('[id^="yandex_rtb"], [id^="yandex_rtb_"], .yandex-rtb').remove();
  $root.find(".wrapper").each((_, el) => {
    $(el).replaceWith($(el).contents());
  });
  $root.find("div,section,p").each((_, el) => {
    const $el = $(el);
    if ($el.children().length === 0 && /^\s*$/.test($el.text()) && $el.find("img").length === 0) $el.remove();
  });
  // lazy images
  $root.find("img").each((_, el) => {
    const $el = $(el);
    const src = $el.attr("data-src") || $el.attr("data-lazy-src") || $el.attr("src") || "";
    if (!src || /lazy_placeholder|placeholder\./.test(src)) {
      const srcset = $el.attr("data-srcset") || "";
      const first = srcset.split(",")[0]?.trim().split(" ")[0];
      if (first) $el.attr("src", abs(first));
      else $el.remove();
      return;
    }
    $el.attr("src", abs(src));
    $el.removeAttr("data-src");
    $el.removeAttr("data-srcset");
    $el.removeAttr("srcset");
    $el.removeAttr("loading");
    $el.removeAttr("decoding");
    $el.removeAttr("sizes");
  });
  // links
  $root.find("a").each((_, el) => {
    const $el = $(el);
    const href = $el.attr("href") || "";
    if (!href || href.startsWith("#")) return;
    let next = href;
    try {
      const u = new URL(href, BASE + "/");
      if (/(^|\.)petithub\.ru$/.test(u.hostname)) {
        const slug = u.pathname.replace(/^\/|\/$/g, "");
        if (knownPostSlugs.has(slug)) next = `/articles/${slug}`;
        else if (knownNeighborSlugs.has(slug)) next = `/neighbors/${slug}`;
        else if (["furniture", "outfits", "crops", "flowers", "fish", "insects", "shore-dwellers", "recipes", "promocodes", "updates", "interactive-map"].includes(slug))
          next = `/${slug}`;
        else next = u.href;
      } else next = u.href;
    } catch { /* keep */ }
    $el.attr("href", next);
    $el.removeAttr("onclick");
  });
  // tables & misc
  $root.find("table").removeAttr("style").removeAttr("onclick");
  $root.find("th,td").removeAttr("onclick").removeAttr("style");
  $root.find("[onclick],[onload],[onerror]").each((_, el) => {
    $(el).removeAttr("onclick").removeAttr("onload").removeAttr("onerror");
  });
  return $root.html() || "";
}

function firstImage(html = "") {
  const $ = cheerio.load(html);
  const img = $("img").first();
  if (!img.length) return "";
  return abs(img.attr("data-src") || img.attr("src") || "");
}

/* ------------------------------------------------------------------ */
/* Collections tables                                                  */
/* ------------------------------------------------------------------ */
const COLLECTION_SLUGS = ["recipes", "furniture", "outfits", "crops", "flowers", "fish", "insects", "shore-dwellers"];

function parseCollection(html, slug) {
  const $ = cheerio.load(html);
  // choose the table with the most item rows
  let best = null;
  let bestCount = -1;
  $("table.coastal-table").each((_, t) => {
    const count = $(t).find("tr.recipe-row").length;
    if (count > bestCount) {
      bestCount = count;
      best = t;
    }
  });
  if (!best) return { slug, columns: [], sections: [], total: 0 };
  const $t = $(best);
  const headers = [];
  let checkIdx = -1;
  let imgIdx = -1;
  $t.find("thead tr").first().find("th").each((i, th) => {
    const text = $(th).text().replace(/\s+/g, " ").trim();
    if (/^✔|^галочка/i.test(text) || i === 0) checkIdx = i;
    else if (/изобр|фото|икон/i.test(text)) imgIdx = i;
    headers.push(text);
  });
  if (imgIdx === -1) imgIdx = 1;
  if (checkIdx === -1) checkIdx = 0;
  const labels = headers.filter((_, i) => i !== checkIdx && i !== imgIdx);

  const sections = [];
  let current = null;
  $t.find("tr").each((_, tr) => {
    const $tr = $(tr);
    if ($tr.hasClass("recipe-category")) {
      const name = $tr.text().replace(/[▼▸▶]/g, "").replace(/\s+/g, " ").trim();
      current = { name: name || "Без категории", items: [] };
      sections.push(current);
      return;
    }
    if (!$tr.hasClass("recipe-row")) return;
    const tds = $tr.children("td").toArray();
    let id = "";
    let img = "";
    const cells = [];
    tds.forEach((td, i) => {
      const $td = $(td);
      if (i === checkIdx) {
        id = $td.find("input").attr("data-id") || "";
        return;
      }
      if (i === imgIdx) {
        const im = $td.find("img").first();
        if (im.length) img = abs(im.attr("data-src") || im.attr("src") || "");
        return;
      }
      const txt = $td.text().replace(/\s+/g, " ").trim();
      cells.push(txt);
    });
    if (!current) {
      current = { name: "Все предметы", items: [] };
      sections.push(current);
    }
    if (!id) id = `${slug}-${sections.length}-${current.items.length + 1}`;
    current.items.push({ id, img, cells });
  });
  // drop empty sections
  const cleaned = sections.filter((s) => s.items.length > 0);
  const total = cleaned.reduce((n, s) => n + s.items.length, 0);
  return { slug, columns: labels, sections: cleaned, total };
}

/* ------------------------------------------------------------------ */
/* Neighbor character page → structured fields                         */
/* ------------------------------------------------------------------ */
function parseNeighborPage(bio) {
  const res = { content: "", card: {} };
  if (!bio) return res;
  const $ = cheerio.load(`<div id="root">${bio}</div>`);
  const $root = $("#root");
  const $content = $root.find(".character-content").first();
  res.content = $content.length ? $content.html() || "" : $root.html() || "";
  const info = {};
  $root.find(".character-card .info-block").each((_, el) => {
    const $el = $(el);
    const label = $el.children(".info-label").first().text().replace(/\s+/g, " ").trim();
    if (!label) return;
    const value = $el.find(".info-value").first().text().replace(/\s+/g, " ").trim();
    if (label === "Любит") {
      const items = [];
      $el.find(".info-list li").each((_, li) => {
        const $li = $(li);
        const $item = $li.find(".item").first();
        const name = ($item.length ? $item.attr("data-name") || $item.text() : $li.text()).replace(/\s+/g, " ").trim();
        if (!name) return;
        const im = $li.find("img").first();
        items.push({
          name,
          img: abs($item.attr("data-img") || (im.length ? im.attr("data-src") || im.attr("src") : "") || ""),
          desc: $item.attr("data-desc") || "",
        });
      });
      info.loves = items;
    } else if (label === "Нравится") {
      info.likes = $el.find(".info-list li").map((_, li) => $(li).text().replace(/\s+/g, " ").trim()).get().filter(Boolean);
    } else if (label === "Не нравится") {
      info.dislikes = $el.find(".info-list li").map((_, li) => $(li).text().replace(/\s+/g, " ").trim()).get().filter(Boolean);
    } else if (label === "День рождения") info.birthdayText = value;
    else if (label === "Роль") info.role = value;
    else if (label === "Комплект мебели") info.furnitureSet = value;
    else if (label === "Галактика") info.galaxyName = value;
  });
  res.card = info;
  return res;
}

/* ------------------------------------------------------------------ */
/* Main                                                                */
/* ------------------------------------------------------------------ */
async function main() {
  await mkdir(OUT, { recursive: true });

  /* ---- 1. Posts + pages via WP REST ---- */
  log("fetching posts...");
  const rawPosts = await fetchJson(`${BASE}/wp-json/wp/v2/posts?per_page=100&_embed=1`);
  log("posts:", rawPosts.length);
  const postSlugs = new Set(rawPosts.map((p) => p.slug));

  // categories are in _embedded wp:term; build map from ids
  const catMap = new Map();
  for (const p of rawPosts) {
    const terms = p._embedded?.["wp:term"] || [];
    for (const group of terms) for (const t of group) if (t.taxonomy === "category") catMap.set(t.id, t.name);
  }
  const posts = rawPosts.map((p) => {
    const media = p._embedded?.["wp:featuredmedia"]?.[0];
    const featured = abs(media?.source_url || media?.media_details?.sizes?.medium_large?.source_url || "") || firstImage(p.content?.rendered);
    return {
      id: p.id,
      slug: p.slug,
      title: decodeEntities(p.title?.rendered || ""),
      excerpt: stripTags(p.excerpt?.rendered || "").replace(/\[…\]|\[\.\.\.\]/g, "…"),
      content: cleanContent(p.content?.rendered || "", postSlugs, new Set()),
      date: p.date,
      modified: p.modified,
      categories: (p.categories || []).map((id) => catMap.get(id) || "Новости"),
      image: featured,
    };
  });

  log("fetching pages...");
  const rawPages = await fetchJson(`${BASE}/wp-json/wp/v2/pages?per_page=100&_embed=1`);
  log("pages:", rawPages.length);

  // neighbors slugs (from all-neighbors page)
  log("parsing neighbors list...");
  const allNeighborsHtml = await fetchText(`${BASE}/all-neighbors/`);
  const $nb = cheerio.load(allNeighborsHtml);
  const neighborsMap = new Map();
  $nb(".avatars-grid a.avatar").each((_, el) => {
    const $el = $nb(el);
    const href = $el.attr("href") || "";
    const slug = slugFromUrl(href);
    if (!slug) return;
    const img = $el.find("img").first();
    const icon = abs(img.attr("data-src") || img.attr("src") || "");
    const name = $el.find(".avatar-name").text().trim() || $el.text().trim();
    const cls = $el.attr("class") || "";
    const prev = neighborsMap.get(slug) || {};
    neighborsMap.set(slug, {
      slug,
      name: prev.name || name,
      icon: prev.icon || icon,
      planet: prev.planet || $el.attr("data-planet") || "",
      isNew: prev.isNew || /\bnew\b/i.test(cls),
      isNpc: prev.isNpc || /\bnpc\b/i.test(cls),
      isLegendary: prev.isLegendary || /\blegendary\b/i.test(cls),
      bio: prev.bio || "",
      image: prev.image || "",
    });
  });
  log("neighbors:", neighborsMap.size);
  const neighborSlugs = new Set(neighborsMap.keys());

  const pagesBySlug = {};
  for (const p of rawPages) {
    const media = p._embedded?.["wp:featuredmedia"]?.[0];
    pagesBySlug[p.slug] = {
      slug: p.slug,
      title: decodeEntities(p.title?.rendered || ""),
      excerpt: stripTags(p.excerpt?.rendered || "").slice(0, 400),
      content: cleanContent(p.content?.rendered || "", postSlugs, neighborSlugs),
      image: abs(media?.source_url || "") || firstImage(p.content?.rendered),
      modified: p.modified,
    };
  }

  // merge neighbor bio pages
  for (const [slug, n] of neighborsMap) {
    const pg = pagesBySlug[slug];
    if (pg) {
      n.bio = pg.content;
      n.image = pg.image || "";
      if (!n.name || n.name.length < 2) n.name = pg.title;
    }
  }
  // extract splash art + structured card data from neighbor page
  for (const [slug, n] of neighborsMap) {
    const bio = n.bio || "";
    if (!bio) continue;
    const m = bio.match(/<img[^>]*class="[^"]*character-img[^"]*"[^>]*>/i);
    if (m) {
      const src = m[0].match(/src="([^"]+)"/);
      n.splash = src ? abs(src[1]) : "";
    }
    const parsed = parseNeighborPage(bio);
    n.content = parsed.content;
    Object.assign(n, parsed.card);
    delete n.bio;
  }
  // second pass: any neighbor icons missing → use page image
  const neighbors = [...neighborsMap.values()].map((n) => ({
    ...n,
    splash: n.splash || "",
    content: n.content || "",
    icon: n.icon || n.image,
  }));

  /* ---- 2. Tier lists ---- */
  log("parsing tier popular...");
  const tierPopHtml = await fetchText(`${BASE}/tier-list-popular/`);
  const tierUtilityHtml = await fetchText(`${BASE}/tier-list-utility/`);
  const decodeDataScripts = (html) =>
    [...html.matchAll(/<script[^>]*src=["'](data:[^"']+)["']/g)]
      .map((m) => {
        try {
          return Buffer.from(m[1].split(",")[1], "base64").toString("utf8");
        } catch {
          return "";
        }
      })
      .join("\n");
  let tierVoteSource = tierPopHtml + "\n" + decodeDataScripts(tierPopHtml);
  const tierVoteConfig = (tierVoteSource.match(/var TierVote\s*=\s*\{[^}]+\}/) || [""])[0];
  const nonce = (tierVoteConfig.match(/"nonce":"([^"]+)"/) || [])[1];
  let votes = {};
  if (nonce) {
    try {
      const v = await fetchJson(`${BASE}/wp-admin/admin-ajax.php?action=get_tier_votes&nonce=${nonce}`, {
        headers: { referer: `${BASE}/tier-list-popular/` },
      });
      votes = v?.data?.votes || {};
    } catch (e) {
      log("votes error", e.message);
    }
  }
  const $tp = cheerio.load(tierPopHtml);
  const popular = [];
  const seenPop = new Set();
  $tp(".avatars-grid a.avatar").each((_, el) => {
    const $el = $tp(el);
    const name = $el.find(".avatar-name").text().trim();
    if (!name || seenPop.has(name)) return;
    seenPop.add(name);
    const img = $el.find("img").first();
    popular.push({
      name,
      slug: slugFromUrl($el.attr("href")),
      icon: abs(img.attr("data-src") || img.attr("src") || ""),
      planet: $el.attr("data-planet") || "",
      votes: Number(votes[name] || 0),
    });
  });
  // ensure all voters present
  for (const [name, cnt] of Object.entries(votes)) {
    if (seenPop.has(name)) continue;
    const nb = neighbors.find((n) => n.name === name);
    popular.push({ name, slug: nb?.slug || "", icon: nb?.icon || "", planet: nb?.planet || "", votes: Number(cnt) });
  }
  popular.sort((a, b) => b.votes - a.votes);

  log("parsing tier utility...");
  const $tu = cheerio.load(tierUtilityHtml);
  const utility = [];
  $tu(".utility-tier-row").each((_, row) => {
    const $row = $tu(row);
    const label = $row.find(".utility-tier-label").text().trim();
    const items = [];
    $row.find(".avatar").each((_, a) => {
      const $a = $tu(a);
      const img = $a.find("img").first();
      items.push({
        name: $a.find(".avatar-name").text().trim(),
        slug: slugFromUrl($a.attr("href")),
        icon: abs(img.attr("data-src") || img.attr("src") || ""),
        planet: $a.attr("data-planet") || "",
      });
    });
    if (label && items.length) utility.push({ tier: label, items });
  });

  /* ---- 3. Collections ---- */
  log("parsing collections...");
  const collections = {};
  const collectionNav = {
    furniture: { title: "Мебель", icon: "https://petithub.ru/wp-content/uploads/2026/09/storage-cabinets-007.webp", color: "amber" },
    outfits: { title: "Одежда", icon: "https://petithub.ru/wp-content/uploads/2026/08/top-006.webp", color: "pink" },
    crops: { title: "Посевы", icon: "https://petithub.ru/wp-content/uploads/2026/10/crop-009.webp", color: "green" },
    flowers: { title: "Цветы", icon: "https://petithub.ru/wp-content/uploads/2026/10/flower-047.webp", color: "violet" },
    fish: { title: "Водные существа", icon: "https://petithub.ru/wp-content/uploads/2026/03/Sanke_Koi_Icon-e1777828685665.webp", color: "sky" },
    insects: { title: "Наземные существа", icon: "https://petithub.ru/wp-content/uploads/2026/03/Kabuto_Beetle_Icon.webp", color: "lime" },
    "shore-dwellers": { title: "Прибрежные обитатели", icon: "https://petithub.ru/wp-content/uploads/2026/03/Bean-Shaped_Fist_Crab_Icon.webp", color: "teal" },
    recipes: { title: "Рецепты", icon: "https://petithub.ru/wp-content/uploads/2026/05/homestyle_assorted_claypot_stew_icon.webp", color: "orange" },
  };
  for (const slug of COLLECTION_SLUGS) {
    try {
      const html = await fetchText(`${BASE}/${slug}/`);
      const parsed = parseCollection(html, slug);
      const pg = pagesBySlug[slug];
      collections[slug] = {
        ...parsed,
        title: collectionNav[slug].title,
        description: pg?.excerpt || "",
        icon: collectionNav[slug].icon,
        color: collectionNav[slug].color,
      };
      log(`  ${slug}: ${parsed.sections.length} sections, ${parsed.total} items, cols=${parsed.columns.length}`);
      if (parsed.total === 0) log("  WARNING empty collection", slug);
    } catch (e) {
      log("collection error", slug, e.message);
      collections[slug] = { slug, columns: [], sections: [], total: 0, ...collectionNav[slug] };
    }
  }

  /* ---- 4. Promocodes ---- */
  log("parsing promocodes...");
  const promoHtml = await fetchText(`${BASE}/promocodes/`);
  const $pr = cheerio.load(promoHtml);
  const promos = [];
  $pr(".promo-card").each((_, el) => {
    const $el = $pr(el);
    const rewards = [];
    $el.find(".promo-reward").each((_, r) => {
      const $r = $pr(r);
      const im = $r.find("img").first();
      const text = $r.find("span").last().text().replace(/\s+/g, " ").trim() || $r.text().trim();
      rewards.push({ name: text, img: im.length ? abs(im.attr("data-src") || im.attr("src") || "") : "" });
    });
    if (!rewards.length) {
      $el.find("img").each((_, im) => {
        const $im = $pr(im);
        rewards.push({ name: $im.attr("alt") || "", img: abs($im.attr("data-src") || $im.attr("src") || "") });
      });
    }
    promos.push({
      code: $el.find(".promo-code").text().trim(),
      expiry: $el.attr("data-expiry") || "",
      expired: $el.hasClass("expired"),
      rewards,
    });
  });
  log("promos:", promos.length);

  /* ---- 5. Updates ---- */
  log("parsing updates...");
  const updHtml = await fetchText(`${BASE}/updates/`);
  const $up = cheerio.load(updHtml);
  // extract css background for update classes
  const cssText = [...updHtml.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map((m) => m[1]).join("\n");
  const bgFor = (cls) => {
    const re = new RegExp(`\\.${cls}[^{}]*\\{[^{}]*background(?:-image)?\\s*:\\s*url\\(([^)]+)\\)`, "i");
    const m = cssText.match(re);
    return m ? abs(m[1].replace(/["']/g, "")) : "";
  };
  const updates = [];
  const seenUpd = new Set();
  $up("a.update-card").each((_, el) => {
    const $el = $up(el);
    const version = $el.find(".update-version").text().trim();
    if (!version || seenUpd.has(version)) return;
    seenUpd.add(version);
    const cls = ($el.attr("class") || "").split(/\s+/).find((c) => c.startsWith("update-") && c !== "update-card") || "";
    let bg = "";
    const style = $el.attr("style") || "";
    const m = style.match(/url\(([^)]+)\)/);
    if (m) bg = abs(m[1].replace(/["']/g, ""));
    if (!bg && cls) bg = bgFor(cls);
    updates.push({
      version,
      title: $el.find(".update-info strong").text().trim(),
      date: $el.find(".update-info small").text().trim(),
      href: $el.attr("href") || "",
      image: bg,
      cls,
    });
  });
  log("updates:", updates.length, updates.map((u) => u.version).join(", "));

  /* ---- 6. Gifts ---- */
  log("parsing gifts...");
  const giftsHtml = await fetchText(`${BASE}/neighbor-gifts/`);
  const $gf = cheerio.load(giftsHtml);
  const gifts = [];
  $gf(".neighbor-card").each((_, el) => {
    const $el = $gf(el);
    const link = $el.find("a.avatar").attr("href") || "";
    const icon = $el.find("a.avatar img").first();
    const sections = [];
    $el.find(".neighbor-section").each((_, s) => {
      const $s = $gf(s);
      const label = $s.find(".label").text().trim();
      const items = [];
      $s.find(".items > *").each((_, item) => {
        const $i = $gf(item);
        const name = $i.attr("data-name") || $i.text().replace(/\s+/g, " ").trim();
        if (!name) return;
        const im = $i.find("img").first();
        items.push({
          name,
          img: abs($i.attr("data-img") || (im.length ? im.attr("data-src") || im.attr("src") : "") || ""),
          desc: $i.attr("data-desc") || "",
        });
      });
      sections.push({ label, items });
    });
    gifts.push({
      slug: slugFromUrl(link),
      name: $el.find("a.avatar .avatar-name").text().trim(),
      icon: icon.length ? abs(icon.attr("src") || icon.attr("data-src") || "") : "",
      planet: $el.find("a.avatar").attr("data-planet") || "",
      checkId: $el.find("input.gift-check").attr("data-id") || "",
      sections,
    });
  });
  log("gifts:", gifts.length);

  /* ---- 7. Birthdays ---- */
  log("parsing birthdays...");
  const bdayHtml = await fetchText(`${BASE}/neighbor-birthday/`);
  const $bd = cheerio.load(bdayHtml);
  const MONTHS = {
    января: 1, февраля: 2, марта: 3, апреля: 4, мая: 5, июня: 6,
    июля: 7, августа: 8, сентября: 9, октября: 10, ноября: 11, декабря: 12,
  };
  const birthdays = [];
  $bd(".birthday-table tr.recipe-row").each((_, tr) => {
    const $tr = $bd(tr);
    const $a = $tr.find("a.avatar").first();
    const img = $a.find("img").first();
    const name = $a.find(".avatar-name").text().trim() || $a.text().trim();
    if (!name) return;
    const dateText = $tr.find("td").last().text().trim();
    let day = 0;
    let month = 0;
    const parts = dateText.toLowerCase().match(/(\d+)\s+([а-яё]+)/);
    if (parts) {
      day = Number(parts[1]);
      month = MONTHS[parts[2]] || 0;
    }
    birthdays.push({
      name,
      slug: slugFromUrl($a.attr("href") || ""),
      icon: img.length ? abs(img.attr("data-src") || img.attr("src") || "") : "",
      planet: $a.attr("data-planet") || "",
      dateText,
      day,
      month,
    });
  });
  birthdays.sort((a, b) => a.month - b.month || a.day - b.day);
  log("birthdays:", birthdays.length);

  /* ---- 8. Daily checklist ---- */
  log("parsing daily checklist...");
  const dailyHtml = await fetchText(`${BASE}/daily-checklist/`);
  let dailyTasks = [];
  const dataScripts = [...dailyHtml.matchAll(/<script[^>]*src=["'](data:[^"']+)["']/g)].map((m) => m[1]);
  for (const d of dataScripts) {
    try {
      const t = Buffer.from(d.split(",")[1], "base64").toString("utf8");
      if (!/const tasks=/.test(t)) continue;
      const start = t.indexOf("const tasks=") + "const tasks=".length;
      let depth = 0, inStr = false, esc = false, end = -1, quote = "";
      for (let i = start; i < t.length; i++) {
        const c = t[i];
        if (inStr) {
          if (esc) esc = false;
          else if (c === "\\") esc = true;
          else if (c === quote) inStr = false;
        } else if (c === '"' || c === "'" || c === "`") { inStr = true; quote = c; }
        else if (c === "[") depth++;
        else if (c === "]") { depth--; if (depth === 0) { end = i + 1; break; } }
      }
      const arr = new Function(`return ${t.slice(start, end)}`)();
      const mapLinks = (html = "") =>
        html.replace(/href=['"]([^'"]+)['"]/g, (full, href) => {
          try {
            const u = new URL(href);
            if (!/(^|\.)petithub\.ru$/.test(u.hostname)) return full;
            const slug = u.pathname.replace(/^\/|\/$/g, "");
            if (["neighbor-gifts", "promocodes", "tier-list-popular", "tier-list-utility", "collections", "interactive-map", "checklist", "daily-checklist", "recipes", "updates"].includes(slug))
              return `href="/${slug}"`;
            if (postSlugs.has(slug)) return `href="/articles/${slug}"`;
            return `href="${u.href}" target="_blank" rel="noopener noreferrer"`;
          } catch {
            return full;
          }
        });
      dailyTasks = arr.map((task) => ({ ...task, description: mapLinks(task.description || "") }));
      break;
    } catch (e) {
      log("daily parse error", e.message);
    }
  }
  log("daily tasks:", dailyTasks.length);

  /* ---- 9. Neighbor checklist ---- */
  log("parsing checklist...");
  const checkHtml = await fetchText(`${BASE}/checklist/`);
  const $cl = cheerio.load(checkHtml);
  const checklist = [];
  const seenCl = new Set();
  $cl(".card").each((_, el) => {
    const $el = $cl(el);
    const name = $el.find(".name").text().trim();
    if (!name || seenCl.has(name)) return;
    seenCl.add(name);
    const img = $el.find("img").first();
    checklist.push({
      id: $el.attr("data-id") || String(checklist.length + 1),
      name,
      trust: $el.find(".trust-display").text().trim(),
      image: img.length ? abs(img.attr("data-src") || img.attr("src") || "") : "",
    });
  });
  log("checklist cards:", checklist.length);

  /* ---- 10. Interactive map ---- */
  log("parsing map...");
  let map = { zones: [], collectionMeta: {}, settings: {} };
  try {
    const raw = await fetchText(`${BASE}/wp-json/petithub-astro/v1/public-map.js`);
    const start = raw.indexOf("{", raw.indexOf("PH_ASTRO_MAP_DATA="));
    let depth = 0, inStr = false, esc = false, end = -1;
    for (let i = start; i < raw.length; i++) {
      const c = raw[i];
      if (inStr) {
        if (esc) esc = false;
        else if (c === "\\") esc = true;
        else if (c === '"') inStr = false;
      } else if (c === '"') inStr = true;
      else if (c === "{") depth++;
      else if (c === "}") { depth--; if (depth === 0) { end = i + 1; break; } }
    }
    map = JSON.parse(raw.slice(start, end));
    log("map zones:", map.zones?.length, "islands:", map.zones?.reduce((n, z) => n + (z.islands?.length || 0), 0));
  } catch (e) {
    log("map parse error", e.message);
  }

  /* ---- 11. Neighbor page meta + galaxies content ---- */
  // Galaxy pages
  const galaxies = [
    { slug: "hexia", planet: "hexia", title: "Хэся", icon: "https://petithub.ru/wp-content/uploads/2026/05/hexia_icon_blue.webp", color: "violet" },
    { slug: "taffeh", planet: "taffe", title: "Тафис", icon: "https://petithub.ru/wp-content/uploads/2026/05/taffeh_icon_blue.webp", color: "sky" },
    { slug: "norvanya", planet: "norvanya", title: "Норвания", icon: "https://petithub.ru/wp-content/uploads/2026/05/norvan_icon_blue.webp", color: "teal" },
    { slug: "pashah", planet: "pashah", title: "Пашах", icon: "https://petithub.ru/wp-content/uploads/2026/05/pashah_icon_blue.webp", color: "amber" },
  ].map((g) => ({
    ...g,
    content: pagesBySlug[g.slug]?.content || "",
    excerpt: pagesBySlug[g.slug]?.excerpt || "",
    image: pagesBySlug[g.slug]?.image || "",
    neighbors: neighbors.filter((n) => n.planet === g.planet).map((n) => n.slug),
  }));

  /* ---- 12. Info pages ---- */
  const INFO_SLUGS = ["about", "ad", "partners", "contacts", "privacy-policy", "terms-of-service", "main", "tools", "tier-lists", "neighbors", "collections"];
  const infoPages = {};
  for (const s of INFO_SLUGS) if (pagesBySlug[s]) infoPages[s] = pagesBySlug[s];

  /* ---- 13. Neighbor detail pages from REST (all neighbor slugs) ---- */
  // pagesBySlug already includes neighbor pages content used in neighbors[].bio.
  // But some neighbor pages may be posts? Fallback: title only.

  /* ---- write files ---- */
  const write = async (name, data) => {
    await writeFile(path.join(OUT, name), JSON.stringify(data));
    log("wrote", name);
  };
  await write("posts.json", posts);
  await write("neighbors.json", neighbors);
  await write("tier-popular.json", popular);
  await write("tier-utility.json", utility);
  await write("collections.json", collections);
  await write("promocodes.json", promos);
  await write("updates.json", updates);
  await write("gifts.json", gifts);
  await write("birthdays.json", birthdays);
  await write("daily.json", dailyTasks);
  await write("checklist.json", checklist);
  await write("map.json", map);
  await write("galaxies.json", galaxies);
  await write("info.json", infoPages);
  const pagesLite = {};
  for (const [k, v] of Object.entries(pagesBySlug)) if (!neighborSlugs.has(k)) pagesLite[k] = v;
  await write("pages.json", pagesLite);

  const stats = {
    posts: posts.length,
    neighbors: neighbors.length,
    collections: Object.fromEntries(Object.entries(collections).map(([k, v]) => [k, v.total])),
    promos: promos.length,
    updates: updates.length,
    gifts: gifts.length,
    birthdays: birthdays.length,
    daily: dailyTasks.length,
    checklist: checklist.length,
    mapZones: map.zones?.length || 0,
  };
  await write("stats.json", stats);
  const { splitData } = await import("./split-data.mjs");
  log("split", JSON.stringify(splitData()));
  log("DONE", JSON.stringify(stats));
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
