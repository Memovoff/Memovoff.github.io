import { useState } from "react";
import { cn } from "../lib/utils";

type Props = {
  src?: string;
  alt: string;
  className?: string;
  imgClassName?: string;
  eager?: boolean;
};

/** Image with a quiet branded fallback when an asset is missing. */
export default function SmartImage({ src, alt, className, imgClassName, eager }: Props) {
  const [failed, setFailed] = useState(false);
  const showFallback = !src || failed;
  return (
    <div className={cn("relative overflow-hidden bg-surface-2", className)}>
      {showFallback ? (
        <div className="absolute inset-0 grid place-items-center bg-[radial-gradient(120%_100%_at_50%_0%,color-mix(in_srgb,var(--primary)_16%,transparent),transparent_70%)] bg-surface-2">
          <svg viewBox="0 0 64 64" className="h-12 w-12 text-muted/50" aria-hidden="true">
            <circle cx="32" cy="32" r="11" fill="none" stroke="currentColor" strokeWidth="2.4" />
            <ellipse cx="32" cy="32" rx="26" ry="10" fill="none" stroke="currentColor" strokeWidth="2.4" transform="rotate(-24 32 32)" />
          </svg>
        </div>
      ) : (
        <img
          src={src}
          alt={alt}
          loading={eager ? "eager" : "lazy"}
          decoding="async"
          draggable={false}
          onError={() => setFailed(true)}
          className={cn("h-full w-full object-cover", imgClassName)}
        />
      )}
    </div>
  );
}
