import raw from "../../data/posts-lite.json";
import type { Post } from "../types";

export type PostLite = Omit<Post, "content"> & { readMin: number };

export const posts = raw as unknown as PostLite[];
export const postBySlug = new Map(posts.map((p) => [p.slug, p]));

const contentModules = import.meta.glob("../../data/post-content/*.json");

/** Lazily loads the full HTML of an article (each article is a separate tiny chunk). */
export async function loadPostContent(slug: string): Promise<string> {
  const loader = contentModules[`../../data/post-content/${slug}.json`];
  if (!loader) return "";
  try {
    const mod = (await loader()) as { default: unknown };
    return typeof mod.default === "string" ? mod.default : "";
  } catch {
    return "";
  }
}
