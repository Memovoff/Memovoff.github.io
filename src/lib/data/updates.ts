import rawUpdates from "../../data/updates.json";
import type { Update } from "../types";

export const updates = rawUpdates as unknown as Update[];
