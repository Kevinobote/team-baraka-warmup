import type { CSSProperties } from "react";

type Props = { done: number; total: number; className?: string };

/**
 * The printed border of a list's cloth. It starts faint and prints from the left as items are
 * ticked off. Decoration only: always show "2 of 5 done" as text nearby.
 */
export function ClothBorder({ done, total, className = "" }: Props) {
  const printed = total === 0 ? 0 : (done / total) * 100;
  return (
    <span
      aria-hidden
      className={`cloth-border ${className}`}
      style={{ "--printed": `${printed}%` } as CSSProperties}
    />
  );
}
