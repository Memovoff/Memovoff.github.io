import { lazy, Suspense, useEffect, useState } from "react";
import { BrowserRouter, Route, Routes, useLocation } from "react-router-dom";
import Header from "./components/Header";
import Footer from "./components/Footer";
import { useTheme } from "./lib/utils";

const SearchPalette = lazy(() => import("./components/SearchPalette"));

const Home = lazy(() => import("./pages/Home"));
const Articles = lazy(() => import("./pages/Articles"));
const ArticleDetail = lazy(() => import("./pages/ArticleDetail"));
const Neighbors = lazy(() => import("./pages/Neighbors"));
const NeighborDetail = lazy(() => import("./pages/NeighborDetail"));
const NeighborGifts = lazy(() => import("./pages/NeighborGifts"));
const NeighborBirthday = lazy(() => import("./pages/NeighborBirthday"));
const TierLists = lazy(() => import("./pages/TierLists"));
const TierPopular = lazy(() => import("./pages/TierPopular"));
const TierUtility = lazy(() => import("./pages/TierUtility"));
const CollectionsHub = lazy(() => import("./pages/CollectionsHub"));
const CollectionPage = lazy(() => import("./pages/CollectionPage"));
const Promocodes = lazy(() => import("./pages/Promocodes"));
const Updates = lazy(() => import("./pages/Updates"));
const Galaxies = lazy(() => import("./pages/Galaxies"));
const GalaxyDetail = lazy(() => import("./pages/GalaxyDetail"));
const InteractiveMap = lazy(() => import("./pages/InteractiveMap"));
const Checklist = lazy(() => import("./pages/Checklist"));
const DailyChecklist = lazy(() => import("./pages/DailyChecklist"));
const Tools = lazy(() => import("./pages/Tools"));
const InfoPage = lazy(() => import("./pages/InfoPage"));
const Admin = lazy(() => import("./pages/Admin"));
const NotFound = lazy(() => import("./pages/NotFound"));

function ScrollToTop() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) {
      const el = document.getElementById(hash.slice(1));
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "start" });
        return;
      }
    }
    window.scrollTo({ top: 0, left: 0, behavior: "instant" as ScrollBehavior });
  }, [pathname, hash]);
  return null;
}

function PageLoader() {
  return (
    <div className="mx-auto flex w-full max-w-7xl flex-1 items-center justify-center px-4 py-24">
      <div className="flex flex-col items-center gap-3 text-sm font-semibold text-muted">
        <span className="h-8 w-8 animate-spin rounded-full border-2 border-line border-t-primary" aria-hidden />
        Загрузка…
      </div>
    </div>
  );
}

function Shell({
  theme,
  onToggleTheme,
  onOpenSearch,
  searchOpen,
  onCloseSearch,
}: {
  theme: "light" | "dark";
  onToggleTheme: () => void;
  onOpenSearch: () => void;
  searchOpen: boolean;
  onCloseSearch: () => void;
}) {
  const { pathname } = useLocation();
  const isAdmin = pathname === "/admin" || pathname.startsWith("/admin/");

  return (
    <>
      {!isAdmin && <Header theme={theme} onToggleTheme={onToggleTheme} onOpenSearch={onOpenSearch} />}
      <main className="flex flex-1 flex-col">
        <Suspense fallback={<PageLoader />}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/articles" element={<Articles />} />
            <Route path="/articles/:slug" element={<ArticleDetail />} />
            <Route path="/neighbors" element={<Neighbors />} />
            <Route path="/neighbors/:slug" element={<NeighborDetail />} />
            <Route path="/neighbor-gifts" element={<NeighborGifts />} />
            <Route path="/neighbor-birthday" element={<NeighborBirthday />} />
            <Route path="/tier-lists" element={<TierLists />} />
            <Route path="/tier-list-popular" element={<TierPopular />} />
            <Route path="/tier-list-utility" element={<TierUtility />} />
            <Route path="/collections" element={<CollectionsHub />} />
            <Route path="/recipes" element={<CollectionPage slug="recipes" />} />
            <Route path="/furniture" element={<CollectionPage slug="furniture" />} />
            <Route path="/outfits" element={<CollectionPage slug="outfits" />} />
            <Route path="/crops" element={<CollectionPage slug="crops" />} />
            <Route path="/flowers" element={<CollectionPage slug="flowers" />} />
            <Route path="/fish" element={<CollectionPage slug="fish" />} />
            <Route path="/insects" element={<CollectionPage slug="insects" />} />
            <Route path="/shore-dwellers" element={<CollectionPage slug="shore-dwellers" />} />
            <Route path="/promocodes" element={<Promocodes />} />
            <Route path="/updates" element={<Updates />} />
            <Route path="/galaxies" element={<Galaxies />} />
            <Route path="/galaxies/:slug" element={<GalaxyDetail />} />
            <Route path="/interactive-map" element={<InteractiveMap />} />
            <Route path="/checklist" element={<Checklist />} />
            <Route path="/daily-checklist" element={<DailyChecklist />} />
            <Route path="/tools" element={<Tools />} />
            <Route path="/about" element={<InfoPage slug="about" />} />
            <Route path="/ad" element={<InfoPage slug="ad" />} />
            <Route path="/partners" element={<InfoPage slug="partners" />} />
            <Route path="/contacts" element={<InfoPage slug="contacts" />} />
            <Route path="/privacy-policy" element={<InfoPage slug="privacy-policy" />} />
            <Route path="/terms-of-service" element={<InfoPage slug="terms-of-service" />} />
            <Route path="/admin" element={<Admin />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </main>
      {!isAdmin && <Footer />}
      {!isAdmin && searchOpen && (
        <Suspense fallback={null}>
          <SearchPalette open={searchOpen} onClose={onCloseSearch} />
        </Suspense>
      )}
    </>
  );
}

export default function App() {
  const { theme, toggle } = useTheme();
  const [searchOpen, setSearchOpen] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((v) => !v);
      }
    };
    const onOpenEvent = () => setSearchOpen(true);
    window.addEventListener("keydown", onKey);
    window.addEventListener("ph:open-search", onOpenEvent);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("ph:open-search", onOpenEvent);
    };
  }, []);

  return (
    <BrowserRouter>
      <ScrollToTop />
      <Shell
        theme={theme}
        onToggleTheme={toggle}
        onOpenSearch={() => setSearchOpen(true)}
        searchOpen={searchOpen}
        onCloseSearch={() => setSearchOpen(false)}
      />
    </BrowserRouter>
  );
}
