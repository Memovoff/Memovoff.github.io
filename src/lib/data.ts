import rawPosts from "../data/posts.json";
import rawNeighbors from "../data/neighbors.json";
import rawTierPopular from "../data/tier-popular.json";
import rawTierUtility from "../data/tier-utility.json";
import rawCollections from "../data/collections.json";
import rawPromos from "../data/promocodes.json";
import rawUpdates from "../data/updates.json";
import rawGifts from "../data/gifts.json";
import rawBirthdays from "../data/birthdays.json";
import rawDaily from "../data/daily.json";
import rawChecklist from "../data/checklist.json";
import rawMap from "../data/map.json";
import rawGalaxies from "../data/galaxies.json";
import rawInfo from "../data/info.json";
import rawPages from "../data/pages.json";
import type {
  Birthday,
  ChecklistCard,
  Collection,
  DailyTask,
  Galaxy,
  Gift,
  InfoPage,
  MapData,
  Neighbor,
  Post,
  Promo,
  TierGroup,
  TierPop,
  Update,
} from "./types";

export const posts = rawPosts as unknown as Post[];
export const neighbors = rawNeighbors as unknown as Neighbor[];
export const tierPopular = rawTierPopular as unknown as TierPop[];
export const tierUtility = rawTierUtility as unknown as TierGroup[];
export const collections = rawCollections as unknown as Record<string, Collection>;
export const promos = rawPromos as unknown as Promo[];
export const updates = rawUpdates as unknown as Update[];
const neighborMap = new Map(neighbors.map((n) => [n.slug, n]));
export const gifts = (rawGifts as unknown as Gift[]).map((g) => {
  const n = neighborMap.get(g.slug);
  return n ? { ...g, planet: n.planet || g.planet, icon: n.icon || g.icon } : g;
});
export const birthdays = (rawBirthdays as unknown as Birthday[])
  .map((b) => {
    const n = neighborMap.get(b.slug);
    return n ? { ...b, planet: n.planet || b.planet, icon: n.icon || b.icon } : b;
  })
  .sort((a, b) => a.month - b.month || a.day - b.day);
export const dailyTasks = rawDaily as unknown as DailyTask[];
export const checklist = rawChecklist as unknown as ChecklistCard[];
export const mapData = rawMap as unknown as MapData;
export const galaxies = rawGalaxies as unknown as Galaxy[];
export const infoPages = rawInfo as unknown as Record<string, InfoPage>;
export const pages = rawPages as unknown as Record<string, InfoPage>;

export const COLLECTION_ORDER = [
  "furniture",
  "outfits",
  "crops",
  "flowers",
  "fish",
  "insects",
  "shore-dwellers",
  "recipes",
] as const;

export const collectionList: Collection[] = COLLECTION_ORDER.map((s) => collections[s]).filter(Boolean);

export const planetLabels: Record<string, string> = {
  hexia: "Хэся",
  taffe: "Тафис",
  norvanya: "Норвания",
  pashah: "Пашах",
  npc: "Жители",
};

export const planetColors: Record<string, string> = {
  hexia: "violet",
  taffe: "sky",
  norvanya: "teal",
  pashah: "amber",
  npc: "slate",
};

export function planetLabel(p: string) {
  return planetLabels[p] || p || "Неизвестно";
}

export const neighborBySlug = new Map(neighbors.map((n) => [n.slug, n]));
export const postBySlug = new Map(posts.map((p) => [p.slug, p]));
export const galaxyBySlug = new Map(galaxies.map((g) => [g.slug, g]));

export const totalCollectionItems = Object.values(collections).reduce((n, c) => n + c.total, 0);

export const articleCategories = ["Все", "Новости", "Полезное", "Информация", "Обновления"];

export function categoryColor(cat: string) {
  switch (cat) {
    case "Новости":
      return "sky";
    case "Полезное":
      return "mint";
    case "Информация":
      return "violet";
    case "Обновления":
      return "amber";
    default:
      return "slate";
  }
}
