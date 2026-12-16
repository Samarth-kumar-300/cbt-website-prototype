// The one list on /press: releases and coverage together. Pinned (featured) entries come first, newest first among themselves,
// then everything else newest first. Equal dates fall back to the slug so the order never changes between builds.
// Entries marked `hidden` are left out, whichever list they come from; they stay in the data.
import type { Release } from './content';
import type { CoverageItem } from './coverage';

export type ListItem = { type: 'release'; release: Release } | { type: 'coverage'; item: CoverageItem };

type Ranked = { entry: ListItem; featured: boolean; date: string; slug: string };

export function listItems(releases: readonly Release[], coverage: readonly CoverageItem[]): ListItem[] {
  const ranked: Ranked[] = [
    ...releases.filter((r) => !r.hidden).map((release): Ranked => ({ entry: { type: 'release', release }, featured: false, date: release.date, slug: release.slug })),
    ...coverage.filter((c) => !c.hidden).map((item): Ranked => ({ entry: { type: 'coverage', item }, featured: Boolean(item.featured), date: item.date, slug: item.slug })),
  ];
  ranked.sort((a, b) => Number(b.featured) - Number(a.featured) || b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug));
  return ranked.map((r) => r.entry);
}
