import { createServer } from "vite";
import { writeFileSync } from "node:fs";

const server = await createServer({
  server: { middlewareMode: true },
  appType: "custom",
  logLevel: "error",
});

const React = await import("react");
const { renderToString } = await import("react-dom/server");
const { StaticRouter, Routes, Route } = await import("react-router-dom");
const h = React.createElement;

const routes = [
  ["/", () => import("../src/pages/Home.tsx")],
  ["/articles", () => import("../src/pages/Articles.tsx")],
  ["/articles/:slug", () => import("../src/pages/ArticleDetail.tsx"), "/articles/finalnoe-testirovanie-spisok-izmenenij"],
  ["/neighbors", () => import("../src/pages/Neighbors.tsx")],
  ["/neighbors/:slug", () => import("../src/pages/NeighborDetail.tsx"), "/neighbors/manna"],
  ["/neighbor-gifts", () => import("../src/pages/NeighborGifts.tsx")],
  ["/neighbor-birthday", () => import("../src/pages/NeighborBirthday.tsx")],
  ["/tier-lists", () => import("../src/pages/TierLists.tsx")],
  ["/tier-list-popular", () => import("../src/pages/TierPopular.tsx")],
  ["/tier-list-utility", () => import("../src/pages/TierUtility.tsx")],
  ["/collections", () => import("../src/pages/CollectionsHub.tsx")],
  ["/recipes", () => import("../src/pages/CollectionPage.tsx"), null, { slug: "recipes" }],
  ["/furniture", () => import("../src/pages/CollectionPage.tsx"), null, { slug: "furniture" }],
  ["/outfits", () => import("../src/pages/CollectionPage.tsx"), null, { slug: "outfits" }],
  ["/crops", () => import("../src/pages/CollectionPage.tsx"), null, { slug: "crops" }],
  ["/flowers", () => import("../src/pages/CollectionPage.tsx"), null, { slug: "flowers" }],
  ["/fish", () => import("../src/pages/CollectionPage.tsx"), null, { slug: "fish" }],
  ["/insects", () => import("../src/pages/CollectionPage.tsx"), null, { slug: "insects" }],
  ["/shore-dwellers", () => import("../src/pages/CollectionPage.tsx"), null, { slug: "shore-dwellers" }],
  ["/promocodes", () => import("../src/pages/Promocodes.tsx")],
  ["/updates", () => import("../src/pages/Updates.tsx")],
  ["/galaxies", () => import("../src/pages/Galaxies.tsx")],
  ["/galaxies/:slug", () => import("../src/pages/GalaxyDetail.tsx"), "/galaxies/hexia"],
  ["/interactive-map", () => import("../src/pages/InteractiveMap.tsx")],
  ["/checklist", () => import("../src/pages/Checklist.tsx")],
  ["/daily-checklist", () => import("../src/pages/DailyChecklist.tsx")],
  ["/tools", () => import("../src/pages/Tools.tsx")],
  ["/about", () => import("../src/pages/InfoPage.tsx"), null, { slug: "about" }],
  ["/ad", () => import("../src/pages/InfoPage.tsx"), null, { slug: "ad" }],
  ["/partners", () => import("../src/pages/InfoPage.tsx"), null, { slug: "partners" }],
  ["/contacts", () => import("../src/pages/InfoPage.tsx"), null, { slug: "contacts" }],
  ["/privacy-policy", () => import("../src/pages/InfoPage.tsx"), null, { slug: "privacy-policy" }],
  ["/terms-of-service", () => import("../src/pages/InfoPage.tsx"), null, { slug: "terms-of-service" }],
  ["/admin", () => import("../src/pages/Admin.tsx")],
  ["/does-not-exist", () => import("../src/pages/NotFound.tsx")],
  ["/neighbors/missing-x", () => import("../src/pages/NeighborDetail.tsx"), "/neighbors/missing-x"],
  ["/articles/missing-x", () => import("../src/pages/ArticleDetail.tsx"), "/articles/missing-x"],
  ["/galaxies/missing-x", () => import("../src/pages/GalaxyDetail.tsx"), "/galaxies/missing-x"],
];

const lines = [];
let failed = 0;
for (const [routePath, loader, testUrl, props] of routes) {
  const loc = testUrl || routePath;
  try {
    const mod = await server.ssrLoadModule(new URL(loader.toString().match(/"([^"]+)"/)[1], import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1"));
    const Comp = mod.default;
    const el = h(StaticRouter, { location: loc }, h(Routes, null, h(Route, { path: routePath, element: h(Comp, props || {}) })));
    const html = renderToString(el);
    lines.push(`OK   ${loc} → ${html.length} chars`);
  } catch (e) {
    failed++;
    lines.push(`FAIL ${loc} → ${e?.stack || e}`);
  }
}
lines.push(`\nTOTAL ${routes.length}, FAILED ${failed}`);
writeFileSync(new URL("./_smoke.txt", import.meta.url), lines.join("\n"));
await server.close();
console.log(`smoke done: ${routes.length} routes, ${failed} failed`);
