import rawPromos from "../../data/promocodes.json";
import type { Promo } from "../types";

export const promos = rawPromos as unknown as Promo[];
