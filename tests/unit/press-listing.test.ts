import { describe, expect, it } from 'vitest';
import { RELEASES, type Release } from '@/components/pages/press/content';
import { COVERAGE, type CoverageItem } from '@/components/pages/press/coverage';
import { listItems } from '@/components/pages/press/listing';

const rel = (slug: string, date: string): Release => ({ ...RELEASES[0], slug, date, hidden: false });
const news = (slug: string, date: string, featured?: boolean): CoverageItem => ({ ...COVERAGE[0], slug, date, featured, hidden: false, url: `https://example.org/${slug}` });
const keys = (items: ReturnType<typeof listItems>) => items.map((i) => (i.type === 'release' ? i.release.slug : i.item.slug));

describe('listItems: the one list on /press', () => {
  it('puts releases and coverage in one list, newest first, when nothing is pinned', () => {
    const out = listItems([rel('r-dec10', '2026-12-10'), rel('r-nov18', '2026-11-18')], [news('n-dec09', '2026-12-09')]);
    expect(keys(out)).toEqual(['r-dec10', 'n-dec09', 'r-nov18']);
  });

  it('puts a pinned (featured) entry first, even when releases are newer', () => {
    const out = listItems([rel('r-dec10', '2026-12-10'), rel('r-nov18', '2026-11-18')], [news('n-dec09', '2026-12-09', true)]);
    expect(keys(out)).toEqual(['n-dec09', 'r-dec10', 'r-nov18']);
  });

  it('keeps pinned entries first and orders several of them newest first, then everything else newest first', () => {
    const out = listItems([rel('r-dec10', '2026-12-10')], [news('n-old', '2026-10-01', true), news('n-new', '2026-11-01', true), news('n-plain', '2026-12-11')]);
    expect(keys(out)).toEqual(['n-new', 'n-old', 'n-plain', 'r-dec10']);
  });

  it('breaks ties on the same date by slug, so the order never changes between builds', () => {
    expect(keys(listItems([rel('b', '2026-12-10'), rel('a', '2026-12-10')], []))).toEqual(['a', 'b']);
  });

  it('handles an empty side', () => {
    expect(listItems([], [])).toEqual([]);
    expect(keys(listItems([], [news('only', '2026-12-09')]))).toEqual(['only']);
    expect(keys(listItems([rel('only', '2026-12-09')], []))).toEqual(['only']);
  });

  it('does not change the lists it is given', () => {
    const releases = [rel('a', '2026-12-10'), rel('b', '2026-12-11')];
    listItems(releases, []);
    expect(releases.map((r) => r.slug)).toEqual(['a', 'b']);
  });
});

describe('hidden entries', () => {
  it('are left out of the list, from either side, but stay in the data they came from', () => {
    const releases = [rel('shown', '2026-12-10'), { ...rel('gone', '2026-12-11'), hidden: true }];
    const coverage = [news('n-shown', '2026-12-09'), { ...news('n-gone', '2026-12-12', true), hidden: true }];
    expect(keys(listItems(releases, coverage))).toEqual(['shown', 'n-shown']);
    expect(releases).toHaveLength(2);
    expect(coverage).toHaveLength(2);
  });
});

describe('the real data', () => {
  it('lists exactly what is not hidden', () => {
    const slugs = keys(listItems(RELEASES, COVERAGE));
    for (const r of RELEASES) expect(slugs.includes(r.slug), r.slug).toBe(!r.hidden);
    for (const c of COVERAGE) expect(slugs.includes(c.slug), c.slug).toBe(!c.hidden);
  });
  it('pins the BioSpectrum India article first as soon as it is shown', () => {
    const first = listItems(RELEASES, COVERAGE.map((c) => ({ ...c, hidden: false })))[0];
    expect(first.type).toBe('coverage');
    if (first.type === 'coverage') expect(first.item.outlet).toBe('BioSpectrum India');
  });
  it('currently hides the BioSpectrum India article (the owner asked for it to be hidden for now)', () => {
    expect(COVERAGE.filter((c) => c.hidden).map((c) => c.outlet)).toEqual(['BioSpectrum India']);
  });
});
