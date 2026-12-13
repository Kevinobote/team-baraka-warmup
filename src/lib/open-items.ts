/** "3 open items", "1 open item" or "No open items". */
export function openItemsLabel(count: number): string {
  if (count === 0) return "No open items";
  return count === 1 ? "1 open item" : `${count} open items`;
}
