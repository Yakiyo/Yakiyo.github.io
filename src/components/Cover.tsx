import { useState, type ReactNode } from "react";

interface Props {
  src?: string;
  fallback: ReactNode;
  className?: string;
}

/** Square artwork that falls back to an icon when there is no image or it fails to load. */
export function Cover({ src, fallback, className = "size-20" }: Props) {
  const [failed, setFailed] = useState<string>();

  return (
    <div
      className={`grid shrink-0 place-items-center overflow-hidden rounded-xl bg-line text-accent ${className}`}
    >
      {src && src !== failed ? (
        <img src={src} alt="" className="size-full object-cover" onError={() => setFailed(src)} />
      ) : (
        fallback
      )}
    </div>
  );
}
