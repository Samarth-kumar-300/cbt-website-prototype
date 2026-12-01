import type { Story } from '@/lib/testimonial-stories';

/** A block's grid shows this many cards before Show more on tablets and desktops. Audio cards count toward it like every other card. */
export const PAGE_SIZE = 6;

/** On phones (below 640 px) the grid is one column, so the first 3 cards come before Show more. */
export const PAGE_SIZE_PHONE = 3;

/** The page size for a screen. Phones are narrower than the sm breakpoint (640 px). */
export function pageSizeFor(isPhone: boolean): number {
  return isPhone ? PAGE_SIZE_PHONE : PAGE_SIZE;
}

/**
 * Picks the story to feature above a block's grid: the first one flagged lead, or the only story when a
 * block has exactly one. Audio is never featured, so it is never the lead and never the lone story in the
 * featured slot. Everything else stays in its given order. Featuring is a flag on a story, never arithmetic
 * on how many stories there are.
 */
export function splitFeatured<T extends Story>(stories: readonly T[]): { featured?: T; rest: T[] } {
  const featurable = stories.filter((s) => s.kind !== 'audio');
  const featured = featurable.length === 1 ? featurable[0] : featurable.find((s) => s.lead === true);
  if (!featured) return { rest: [...stories] };
  return { featured, rest: stories.filter((s) => s !== featured) };
}

/** The cards to draw, and how many the Show more button would add. */
export function pageStories<T>(stories: readonly T[], expanded: boolean, size = PAGE_SIZE): { shown: T[]; hidden: number } {
  if (expanded || stories.length <= size) return { shown: [...stories], hidden: 0 };
  return { shown: stories.slice(0, size), hidden: stories.length - size };
}
