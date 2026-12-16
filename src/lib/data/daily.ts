import rawDaily from "../../data/daily.json";
import rawChecklist from "../../data/checklist.json";
import type { ChecklistCard, DailyTask } from "../types";

export const dailyTasks = rawDaily as unknown as DailyTask[];
export const checklist = rawChecklist as unknown as ChecklistCard[];
