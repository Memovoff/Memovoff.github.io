import { copyFileSync, existsSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

// GitHub Pages does not support SPA rewrites: serving 404.html (a copy of index.html)
// lets the client-side router handle deep links like /articles/... and /neighbors/...
const dist = resolve(process.cwd(), "dist");
const index = resolve(dist, "index.html");
if (!existsSync(index)) {
  console.error("dist/index.html not found — run `npm run build` first.");
  process.exit(1);
}
copyFileSync(index, resolve(dist, "404.html"));
writeFileSync(resolve(dist, ".nojekyll"), "");
console.log("Prepared GitHub Pages output: dist/404.html + dist/.nojekyll");
