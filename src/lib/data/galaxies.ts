import rawGalaxies from "../../data/galaxies.json";
import type { Galaxy } from "../types";

export const galaxies = rawGalaxies as unknown as Galaxy[];
export const galaxyBySlug = new Map(galaxies.map((g) => [g.slug, g]));
