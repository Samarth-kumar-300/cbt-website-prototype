// The rules that keep any text an editor types inside the thumbnail. All of them are pure functions, so they are
// tested without a browser. Sizes are in cqw: 1% of the thumbnail's own width, so the poster scales as one piece.

/** The longest poster headline, in characters. Longer text is cut at a word boundary with an ellipsis. */
export const HEADLINE_MAX = 64;
/** The longest sub-line, in characters. */
export const SUBLINE_MAX = 80;

/**
 * Headline size steps. A longer headline gets a smaller size and more lines, chosen so the most lines of each step still
 * fit the 45cqw text zone above the sub-line. `lines` is also a hard limit: text beyond it is cut with an ellipsis.
 * `max` is the longest headline, in characters, that uses the step.
 */
export const HEADLINE_TIERS = {
  xl: { max: 20, size: 7.6, lines: 2 },
  lg: { max: 30, size: 6.4, lines: 3 },
  md: { max: 38, size: 5.4, lines: 3 },
  sm: { max: HEADLINE_MAX, size: 4.4, lines: 4 },
} as const;
export type HeadlineTier = keyof typeof HEADLINE_TIERS;
const TIER_ORDER: readonly HeadlineTier[] = ['xl', 'lg', 'md', 'sm'];

const collapse = (text: string) => text.replace(/\s+/g, ' ').trim();

/** Cuts at the last whole word that fits, leaving room for the ellipsis, and never leaves punctuation hanging before it. */
function cutAtWord(text: string, max: number): string {
  if (text.length <= max) return text;
  const room = max - 1;
  let cut = text.slice(0, room);
  if (text[room] !== ' ') {
    const space = cut.lastIndexOf(' ');
    if (space > 0) cut = cut.slice(0, space);
  }
  return cut.replace(/[\s,;:.\-–—]+$/, '') + '…';
}

export function fitHeadline(text: string, max: number = HEADLINE_MAX): string {
  return cutAtWord(collapse(text), max);
}

export function fitSubline(text: string | undefined): string | undefined {
  const t = collapse(text ?? '');
  return t ? cutAtWord(t, SUBLINE_MAX) : undefined;
}

export function headlineTier(length: number): HeadlineTier {
  return TIER_ORDER.find((t) => length <= HEADLINE_TIERS[t].max) ?? 'sm';
}

/** [before, highlighted, after], or null when there is nothing to highlight. The match is exact, case included. */
export function splitHighlight(headline: string, highlight: string | undefined): [string, string, string] | null {
  const h = highlight?.trim();
  if (!h) return null;
  const at = headline.indexOf(h);
  if (at < 0) return null;
  return [headline.slice(0, at), h, headline.slice(at + h.length)];
}
