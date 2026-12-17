// Downloads every remote asset referenced by site data/UI into public/media/
// and rewrites the references to same-origin /media/... paths.
// Usage: node scripts/localize-media.mjs [--rewrite-only]
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const ROOT = join(here, "..");
const CDN = "https://petithub.ru/wp-content/uploads/";
const OUT = join(ROOT, "public", "media");
const LINKS_OUT = join(ROOT, "public", "media");

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) {
      if (name === "media") continue;
      walk(p, out);
    } else if (/\.(json|tsx?|html)$/.test(name)) {
      out.push(p);
    }
  }
  return out;
}

const files = walk(join(ROOT, "src"));
if (existsSync(join(ROOT, "index.html"))) files.push(join(ROOT, "index.html"));

// collect full remote asset URLs; also account for `const U = "<CDN>"` + template suffixes
const urlRe = /https:\/\/petithub\.ru\/wp-content\/uploads\/[A-Za-z0-9_\-.%]+(?:\/[A-Za-z0-9_\-.%]+)*/g;
const urls = new Set();
for (const f of files) {
  const text = readFileSync(f, "utf8");
  for (const m of text.match(urlRe) || []) urls.add(m);
  for (const m of text.matchAll(/`\$\{U\}(\/[A-Za-z0-9_\-.%/]+)`/g)) {
    urls.add(CDN.replace(/\/$/, "") + m[1]);
  }
}
const list = [...urls].filter((u) => /\.[a-z0-9]+$/i.test(u));
console.log(`assets referenced: ${list.length}`);

const relPath = (url) => url.slice(CDN.length).split("?")[0];
const destPath = (url) => join(OUT, relPath(url));

const args = new Set(process.argv.slice(2));
const rewriteOnly = args.has("--rewrite-only");

if (!rewriteOnly) {
  let next = 0;
  let done = 0;
  let skipped = 0;
  let failed = 0;
  const failures = [];
  const t0 = Date.now();
  const total = list.length;

  async function fetchOne(url) {
    const dest = destPath(url);
    if (existsSync(dest) && statSync(dest).size > 0) {
      skipped++;
      return;
    }
    mkdirSync(dirname(dest), { recursive: true });
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        const res = await fetch(url, {
          signal: AbortSignal.timeout(45000),
          headers: { "user-agent": "Mozilla/5.0 (compatible; PlanetariumSite/1.0)", accept: "image/avif,image/webp,image/*,*/*;q=0.8" },
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const buf = Buffer.from(await res.arrayBuffer());
        if (!buf.length) throw new Error("empty body");
        writeFileSync(dest, buf);
        return;
      } catch (err) {
        if (attempt === 2) {
          failed++;
          failures.push({ url, error: String(err?.message || err) });
        } else {
          await new Promise((r) => setTimeout(r, 400 * (attempt + 1)));
        }
      }
    }
  }

  async function worker() {
    while (true) {
      const i = next++;
      if (i >= total) return;
      await fetchOne(list[i]);
      done++;
      if (done % 100 === 0 || done === total) {
        const s = ((Date.now() - t0) / 1000).toFixed(0);
        console.log(`[media] ${done}/${total} (skipped ${skipped}, failed ${failed}) ${s}s`);
      }
    }
  }

  await Promise.all(Array.from({ length: 16 }, worker));
  console.log(`[media] finished in ${((Date.now() - t0) / 1000).toFixed(1)}s: ok=${done - skipped - failed} skipped=${skipped} failed=${failed}`);
  if (failures.length) {
    writeFileSync(join(here, "_media-failures.json"), JSON.stringify(failures, null, 2));
    console.log("[media] failures written to scripts/_media-failures.json");
  }
}

// Rewrite references in src files
let changed = 0;
for (const f of files) {
  const before = readFileSync(f, "utf8");
  let after = before;
  if (f.endsWith("index.html")) {
    // nothing to rewrite there normally
  } else {
    after = after.replaceAll(CDN, "/media/");
    after = after.replaceAll('"https://petithub.ru/wp-content/uploads"', '"/media"');
  }
  if (after !== before) {
    writeFileSync(f, after);
    changed++;
  }
}
console.log(`[media] rewritten in ${changed} files`);
