/** "2 of 5 done" with a thin bar in the list's colour. Nothing for an empty list. */
export function Progress({ done, total, color }: { done: number; total: number; color: string }) {
  if (total === 0) return null;
  return (
    <span className="mt-3 flex items-center gap-3 text-sm font-normal text-muted">
      <span aria-hidden className="h-1.5 flex-1 overflow-hidden rounded-full bg-line">
        <span
          className="progress-fill block h-full"
          style={{ background: color, transform: `scaleX(${done / total})` }}
        />
      </span>
      {done} of {total} done
    </span>
  );
}
