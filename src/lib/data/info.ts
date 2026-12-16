import rawInfo from "../../data/info.json";
import type { InfoPage } from "../types";

export const infoPages = rawInfo as unknown as Record<string, InfoPage>;
