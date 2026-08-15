/**
 * Deterministic "cloth-bound hardcover" look for books that have no real
 * cover photo. Same title+author always renders the same cover, so the
 * catalogue reads as a consistent, curated shelf rather than random noise.
 */

// A small curated set of cloth-binding colors that all sit comfortably next
// to the brass/parchment palette — not an arbitrary hue wheel.
export const CLOTHS = [
  { bg: "#1B3A2F", label: "ink" }, // bottle green
  { bg: "#5C3A21", label: "walnut" },
  { bg: "#7A2E2E", label: "oxblood" },
  { bg: "#2E4A6B", label: "navy" },
  { bg: "#5B4B8A", label: "plum" },
  { bg: "#3F5D3A", label: "moss" },
] as const;

// Dewey-ish call number prefixes, just enough to feel like a real catalogue.
const CATEGORY_CALL_NUMBERS: Record<string, string> = {
  "Computer Engineering": "004",
  Mathematics: "510",
  Literature: "800",
  History: "900",
  Physics: "530",
  Business: "650",
  Biology: "570",
};

function hashString(input: string): number {
  let hash = 0;
  for (let i = 0; i < input.length; i++) {
    hash = (hash << 5) - hash + input.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash);
}

export function clothFor(title: string, author: string) {
  const h = hashString(`${title}::${author}`);
  return CLOTHS[h % CLOTHS.length];
}

export function callNumberFor(category: string, author: string, id: number) {
  const prefix = CATEGORY_CALL_NUMBERS[category] ?? "000";
  const initials = author
    .split(" ")
    .pop()!
    .slice(0, 3)
    .toUpperCase();
  return `${prefix}.${(id % 90) + 10}\n${initials}`;
}

/** Greedy word-wrap for SVG <text>, since SVG doesn't wrap on its own. */
export function wrapLines(text: string, maxCharsPerLine: number, maxLines: number): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let current = "";

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (candidate.length > maxCharsPerLine && current) {
      lines.push(current);
      current = word;
    } else {
      current = candidate;
    }
    if (lines.length === maxLines) break;
  }
  if (current && lines.length < maxLines) lines.push(current);

  if (lines.length === maxLines) {
    const last = lines[maxLines - 1];
    const consumed = lines.slice(0, maxLines - 1).join(" ").length + last.length;
    if (consumed < text.length) {
      lines[maxLines - 1] = last.length > 3 ? `${last.slice(0, last.length - 1).trimEnd()}…` : `${last}…`;
    }
  }
  return lines;
}
