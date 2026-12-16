import type { MouseEvent } from "react";
import { useNavigate } from "react-router-dom";
import { cn } from "../lib/utils";

/** Renders trusted HTML content and routes internal links through the SPA router. */
export default function ContentHtml({ html, className }: { html: string; className?: string }) {
  const navigate = useNavigate();
  const onClick = (e: MouseEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement | null;
    const a = target?.closest("a");
    if (!a) return;
    const href = a.getAttribute("href") || "";
    if (!href) return;
    let path = "";
    if (href.startsWith("/")) {
      path = href;
    } else {
      try {
        const u = new URL(href, window.location.origin);
        if (/(^|\.)petithub\.ru$/i.test(u.hostname)) path = u.pathname + u.search + u.hash;
      } catch {
        /* ignore */
      }
    }
    if (!path) return;
    if (a.getAttribute("target") === "_blank" && !path.startsWith("/")) return;
    e.preventDefault();
    navigate(path);
  };
  return <div className={cn(className)} onClick={onClick} dangerouslySetInnerHTML={{ __html: html }} />;
}
