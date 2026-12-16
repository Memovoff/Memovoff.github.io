import rawGifts from "../../data/gifts.json";
import type { Gift } from "../types";
import { neighbors } from "./neighbors";

const neighborMap = new Map(neighbors.map((n) => [n.slug, n]));

export const gifts = (rawGifts as unknown as Gift[]).map((g) => {
  const n = neighborMap.get(g.slug);
  return n ? { ...g, planet: n.planet || g.planet, icon: n.icon || g.icon } : g;
});
