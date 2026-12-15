// Each name matches a [data-cloth] or [data-motif] rule in globals.css.
const CLOTHS = ["red", "indigo", "marigold", "green", "plum", "teal"];
const MOTIFS = ["cashew", "star", "flower", "diamond", "sun", "leaf"];

/** The same list always gets the same cloth colour and printed motif, worked out from its id. */
export function listCloth(id: string) {
  let hash = 0;
  for (const char of id) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  return {
    "data-cloth": CLOTHS[hash % CLOTHS.length],
    "data-motif": MOTIFS[Math.floor(hash / CLOTHS.length) % MOTIFS.length],
  };
}
