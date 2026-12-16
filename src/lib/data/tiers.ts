import rawTierPopular from "../../data/tier-popular.json";
import rawTierUtility from "../../data/tier-utility.json";
import type { TierGroup, TierPop } from "../types";

export const tierPopular = rawTierPopular as unknown as TierPop[];
export const tierUtility = rawTierUtility as unknown as TierGroup[];
