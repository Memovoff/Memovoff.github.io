import rawBirthdays from "../../data/birthdays.json";
import type { Birthday } from "../types";
import { neighbors } from "./neighbors";

const neighborMap = new Map(neighbors.map((n) => [n.slug, n]));

export const birthdays = (rawBirthdays as unknown as Birthday[])
  .map((b) => {
    const n = neighborMap.get(b.slug);
    return n ? { ...b, planet: n.planet || b.planet, icon: n.icon || b.icon } : b;
  })
  .sort((a, b) => a.month - b.month || a.day - b.day);
