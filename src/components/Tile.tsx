import type { ReactNode } from "react";

export const tileClass = "tile min-w-0 rounded-2xl border border-line bg-tile p-5";

export function Tile({ className = "", children }: { className?: string; children: ReactNode }) {
  return <section className={`${tileClass} ${className}`}>{children}</section>;
}
