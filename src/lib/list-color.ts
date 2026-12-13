// Mid-tones that stay visible on both the light and the dark background. Decoration only.
const COLORS = ["#0d9488", "#2563eb", "#d97706", "#db2777", "#16a34a", "#dc2626"];

/** The same list always gets the same colour, worked out from its id. */
export function listColor(id: string): string {
  let hash = 0;
  for (const char of id) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  return COLORS[hash % COLORS.length];
}
