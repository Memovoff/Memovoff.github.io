/**
 * Minimal GitHub Contents API client for the in-site admin panel.
 * Everything runs in the browser: the token is stored only in this browser's
 * localStorage and is sent only to api.github.com. Saving a file creates a
 * commit in `main`, which triggers the GitHub Pages deploy workflow.
 */

export const REPO = {
  owner: "Memovoff",
  name: "Memovoff.github.io",
  branch: "main",
};

const API = "https://api.github.com";
const TOKEN_KEY = "ph2-admin-token";

export class GhError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

export function getStoredToken(): string {
  try {
    return localStorage.getItem(TOKEN_KEY) || "";
  } catch {
    return "";
  }
}

export function storeToken(token: string) {
  try {
    localStorage.setItem(TOKEN_KEY, token);
  } catch {
    /* ignore */
  }
}

export function clearStoredToken() {
  try {
    localStorage.removeItem(TOKEN_KEY);
  } catch {
    /* ignore */
  }
}

export function errMessage(e: unknown): string {
  if (e instanceof GhError) {
    if (e.status === 401) return "Токен недействителен или истёк. Войдите заново.";
    if (e.status === 403) return `Нет доступа: ${e.message}`;
    if (e.status === 404) return "Файл или репозиторий не найдены (проверьте права токена).";
    if (e.status === 409) return "Файл на GitHub только что изменился — обновите данные и повторите.";
    if (e.status === 422) return `GitHub отклонил запрос: ${e.message}`;
    if (e.status === 429) return "Слишком много запросов к GitHub. Подождите минуту.";
    return e.message || `Ошибка GitHub (${e.status})`;
  }
  if (e instanceof Error) return e.message;
  return String(e);
}

export function utf8ToBase64(str: string): string {
  const bytes = new TextEncoder().encode(str);
  return bytesToBase64(bytes);
}

export function base64ToUtf8(b64: string): string {
  const bin = atob(b64.replace(/\s/g, ""));
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new TextDecoder().decode(bytes);
}

export function bytesToBase64(bytes: Uint8Array): string {
  let bin = "";
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    bin += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return btoa(bin);
}

function encodePath(path: string) {
  return path
    .split("/")
    .filter(Boolean)
    .map(encodeURIComponent)
    .join("/");
}

async function gh<T>(path: string, token: string, init: RequestInit = {}): Promise<T> {
  let res: Response;
  try {
    res = await fetch(API + path, {
      ...init,
      cache: "no-store",
      headers: {
        Accept: "application/vnd.github+json",
        Authorization: `Bearer ${token}`,
        "X-GitHub-Api-Version": "2022-11-28",
        ...(init.body ? { "Content-Type": "application/json" } : {}),
        ...(init.headers || {}),
      },
    });
  } catch {
    throw new GhError(0, "Не удалось связаться с GitHub. Проверьте подключение к интернету.");
  }
  const text = await res.text();
  let data: unknown = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = null;
  }
  if (!res.ok) {
    const msg = (data as { message?: string } | null)?.message || `GitHub API ${res.status}`;
    throw new GhError(res.status, msg);
  }
  return data as T;
}

export type RepoAccess = { login: string; repo: string };

/** Checks that the token belongs to a user and can push to the repository. */
export async function verifyToken(token: string): Promise<RepoAccess> {
  const repo = await gh<{ full_name: string; permissions?: { push?: boolean } }>(
    `/repos/${REPO.owner}/${REPO.name}`,
    token
  );
  if (!repo.permissions?.push) {
    throw new GhError(403, "токен не имеет прав на запись в репозиторий");
  }
  let login = REPO.owner;
  try {
    const user = await gh<{ login: string }>("/user", token);
    if (user?.login) login = user.login;
  } catch {
    /* fine-grained tokens may not expose /user */
  }
  return { login, repo: repo.full_name };
}

export type RemoteJson<T> = { data: T; sha: string };

export async function readJsonFile<T>(path: string, token: string): Promise<RemoteJson<T>> {
  const res = await gh<{ type?: string; content?: string; encoding?: string; sha?: string }>(
    `/repos/${REPO.owner}/${REPO.name}/contents/${encodePath(path)}?ref=${encodeURIComponent(REPO.branch)}&t=${Date.now()}`,
    token
  );
  if (Array.isArray(res) || res.type !== "file" || !res.content) {
    throw new GhError(404, `Не удалось прочитать ${path}`);
  }
  const text = res.encoding === "base64" ? base64ToUtf8(res.content) : res.content;
  let data: T;
  try {
    data = JSON.parse(text) as T;
  } catch {
    throw new GhError(422, `Файл ${path} повреждён: некорректный JSON`);
  }
  return { data, sha: String(res.sha || "") };
}

export type CommitResult = { sha: string; url: string };

/** Replaces a repository file with fresh JSON (creating a commit in `main`). */
export async function writeJsonFile(
  path: string,
  data: unknown,
  token: string,
  message: string
): Promise<CommitResult> {
  const url = `/repos/${REPO.owner}/${REPO.name}/contents/${encodePath(path)}`;
  let sha = "";
  try {
    const cur = await gh<{ sha?: string }>(`${url}?ref=${encodeURIComponent(REPO.branch)}&t=${Date.now()}`, token);
    sha = String(cur?.sha || "");
  } catch (e) {
    if (!(e instanceof GhError) || e.status !== 404) throw e;
  }

  const body: Record<string, unknown> = {
    message,
    content: utf8ToBase64(JSON.stringify(data)),
    branch: REPO.branch,
  };
  if (sha) body.sha = sha;

  const attempt = async (payload: Record<string, unknown>) => {
    const out = await gh<{ content?: { sha?: string }; commit?: { sha?: string; html_url?: string } }>(url, token, {
      method: "PUT",
      body: JSON.stringify(payload),
    });
    return {
      sha: String(out?.content?.sha || out?.commit?.sha || ""),
      url: String(out?.commit?.html_url || ""),
    };
  };

  try {
    return await attempt(body);
  } catch (e) {
    if (e instanceof GhError && e.status === 409) {
      // Someone else committed in the meantime: get the fresh sha and retry once.
      const cur = await gh<{ sha?: string }>(`${url}?ref=${encodeURIComponent(REPO.branch)}&t=${Date.now()}`, token);
      if (cur?.sha) body.sha = cur.sha;
      return await attempt(body);
    }
    throw e;
  }
}

/** Uploads an image to public/media/uploads/YYYY/MM/ and returns its site path (/media/...). */
export async function uploadImageFile(file: File, token: string): Promise<string> {
  if (!file.type.startsWith("image/")) throw new Error("Можно загружать только изображения.");
  if (file.size > 4 * 1024 * 1024) throw new Error("Файл больше 4 МБ — сожмите изображение (например, в WebP).");

  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const rawExt = (file.name.split(".").pop() || "").toLowerCase().replace(/[^a-z0-9]/g, "");
  const ext = rawExt || (file.type === "image/png" ? "png" : file.type === "image/jpeg" ? "jpg" : "webp");
  const base =
    file.name
      .replace(/\.[^.]+$/, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 48) || "image";
  const path = `public/media/uploads/${y}/${m}/${Date.now()}-${base}.${ext}`;
  const bytes = new Uint8Array(await file.arrayBuffer());

  const url = `/repos/${REPO.owner}/${REPO.name}/contents/${encodePath(path)}`;
  await gh(url, token, {
    method: "PUT",
    body: JSON.stringify({
      message: `Загрузка изображения: ${file.name}`,
      content: bytesToBase64(bytes),
      branch: REPO.branch,
    }),
  });
  return `/media/uploads/${y}/${m}/${path.split("/").pop()}`;
}

export function actionsUrl() {
  return `https://github.com/${REPO.owner}/${REPO.name}/actions`;
}
