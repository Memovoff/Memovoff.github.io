import { useState } from "react";
import { cn } from "../lib/utils";

type Props = {
  src?: string;
  alt: string;
  className?: string;
  imgClassName?: string;
  eager?: boolean;
};

/** Image with graceful fallback when the remote asset is missing. */
export default function SmartImage({ src, alt, className, imgClassName, eager }: Props) {
  const [failed, setFailed] = useState(false);
  const showFallback = !src || failed;
  return (
    <div className={cn("relative overflow-hidden bg-surface-2", className)}>
      {showFallback ? (
        <div className="absolute inset-0 grid place-items-center bg-gradient-to-br from-primary/20 via-surface-2 to-surface text-2xl opacity-70">
          <span aria-hidden>✨</span>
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
