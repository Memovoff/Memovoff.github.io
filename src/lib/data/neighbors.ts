import raw from "../../data/neighbors-lite.json";
import type { Neighbor } from "../types";

export type NeighborLite = Omit<Neighbor, "content">;

export const neighbors = raw as unknown as NeighborLite[];
export const neighborBySlug = new Map(neighbors.map((n) => [n.slug, n]));

const contentModules = import.meta.glob("../../data/neighbor-content/*.json");

/** Lazily loads the full HTML profile content of a neighbor. */
export async function loadNeighborContent(slug: string): Promise<string> {
  const loader = contentModules[`../../data/neighbor-content/${slug}.json`];
  if (!loader) return "";
  try {
    const mod = (await loader()) as { default: unknown };
    return typeof mod.default === "string" ? mod.default : "";
  } catch {
    return "";
  }
}
