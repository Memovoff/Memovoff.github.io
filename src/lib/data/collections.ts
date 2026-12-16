import rawMeta from "../../data/collections-meta.json";
import type { Collection } from "../types";

export type CollectionMeta = Pick<Collection, "slug" | "title" | "description" | "icon" | "color" | "total">;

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

export const collectionMeta = rawMeta as unknown as CollectionMeta[];
const metaBySlug = new Map(collectionMeta.map((c) => [c.slug, c]));

export const collectionList: CollectionMeta[] = COLLECTION_ORDER.map((s) => metaBySlug.get(s)).filter(
  (c): c is CollectionMeta => Boolean(c)
);

export function collectionBySlug(slug: string): CollectionMeta | undefined {
  return metaBySlug.get(slug);
}

export const totalCollectionItems = collectionList.reduce((n, c) => n + c.total, 0);

const modules = import.meta.glob("../../data/collection/*.json");

/** Lazily loads the full catalog of a single collection (only when its page is open). */
export async function loadCollection(slug: string): Promise<Collection | null> {
  const loader = modules[`../../data/collection/${slug}.json`];
  if (!loader) return null;
  try {
    const mod = (await loader()) as { default: unknown };
    return (mod.default as Collection) || null;
  } catch {
    return null;
  }
}
