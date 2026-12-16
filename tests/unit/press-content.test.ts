import { describe, expect, it } from 'vitest';
import {
  BOILERPLATE,
  MEDIA_CONTACT,
  RELEASES,
  formatDateline,
  formatReleaseDate,
  getRelease,
  releasesNewestFirst,
  visibleReleases,
  telHref,
  wordCount,
} from '@/components/pages/press/content';

function collectStrings(value: unknown, out: string[] = []): string[] {
  if (typeof value === 'string') out.push(value);
  else if (Array.isArray(value)) value.forEach((v) => collectStrings(v, out));
  else if (value && typeof value === 'object') Object.values(value).forEach((v) => collectStrings(v, out));
  return out;
}

describe('press release structure rules', () => {
  it('has at least two releases', () => {
    expect(RELEASES.length).toBeGreaterThanOrEqual(2);
  });

  it.each(RELEASES.map((r) => [r.slug, r] as const))('%s follows the release structure', (_id, r) => {
    expect(r.headline.length, 'headline under 100 characters').toBeLessThan(100);
    const lead = wordCount(r.lead);
    expect(lead, `lead is ${lead} words`).toBeGreaterThanOrEqual(25);
    expect(lead, `lead is ${lead} words`).toBeLessThanOrEqual(50);
    expect(r.nextSteps.links.length, '1 or 2 links').toBeGreaterThanOrEqual(1);
    expect(r.nextSteps.links.length, '1 or 2 links').toBeLessThanOrEqual(2);
    for (const l of r.nextSteps.links) expect(l.label.length, `"${l.label}" fits a button on a phone`).toBeLessThanOrEqual(24);
    expect(Object.keys(r), 'a release has no reference number').not.toContain('id');
    expect(r.notice).toBe('For immediate release');
    expect(r.context.blocks.length).toBeGreaterThan(0);
    expect(() => formatReleaseDate(r.date)).not.toThrow();
  });

  it.each(RELEASES.map((r) => [r.slug, r] as const))('%s is text only, in one of the two formats', (_id, r) => {
    expect(['wire', 'video']).toContain(r.format);
    if (r.format === 'video') {
      expect(r.video, 'a video release has a video').toBeDefined();
      expect(r.video!.src).toMatch(/^\/media\/.+\.(mp4|webm)$/);
      expect(r.video!.title.length).toBeGreaterThan(0);
      expect(r.video!.caption.length).toBeGreaterThan(0);
    } else {
      expect(r.video, 'a wire release has no video').toBeUndefined();
    }
    const keys = Object.keys(r.context);
    expect(keys, 'no key-facts strip').not.toContain('highlights');
    for (const b of r.context.blocks) {
      expect(Object.keys(b), 'no dated steps').not.toContain('steps');
      expect(Boolean(b.text) || Boolean(b.bullets?.length), `"${b.heading}" has text or bullets`).toBe(true);
    }
  });

  it('ships one wire release and one video release', () => {
    expect(RELEASES.filter((r) => r.format === 'wire').length).toBeGreaterThanOrEqual(1);
    expect(RELEASES.filter((r) => r.format === 'video').length).toBeGreaterThanOrEqual(1);
  });

  it('keeps the boilerplate between 75 and 100 words', () => {
    const n = wordCount(BOILERPLATE);
    expect(n, `boilerplate is ${n} words`).toBeGreaterThanOrEqual(75);
    expect(n, `boilerplate is ${n} words`).toBeLessThanOrEqual(100);
  });

  it('uses unique slugs', () => {
    expect(new Set(RELEASES.map((r) => r.slug)).size).toBe(RELEASES.length);
  });

  it('follows the copy rules: no ALL CAPS words, no numeric slash dates, no capital AM or PM', () => {
    const strings = collectStrings([RELEASES, BOILERPLATE, MEDIA_CONTACT]);
    for (const s of strings) {
      expect(s, `ALL CAPS in: ${s}`).not.toMatch(/\b[A-Z]{4,}\b/);
      expect(s, `numeric date in: ${s}`).not.toMatch(/\b\d{1,2}\/\d{1,2}\/\d{2,4}\b/);
      expect(s, `capital AM or PM in: ${s}`).not.toMatch(/\b\d{1,2}:\d{2}\s?(AM|PM)\b/);
    }
  });
});

describe('release helpers', () => {
  it('formats dates as Month day, year without shifting by time zone', () => {
    expect(formatReleaseDate('2026-12-14')).toBe('December 14, 2026');
    expect(formatReleaseDate('2027-01-01')).toBe('January 1, 2027');
    expect(formatReleaseDate('2026-12-31')).toBe('December 31, 2026');
  });

  it('rejects dates that do not exist', () => {
    expect(() => formatReleaseDate('2026-02-30')).toThrow(/Invalid release date/);
    expect(() => formatReleaseDate('14/12/2026')).toThrow(/Invalid release date/);
  });

  it('builds the dateline from place and date', () => {
    const r = RELEASES[0];
    expect(formatDateline(r)).toBe(`${r.dateline.city}, ${r.dateline.region}, ${r.dateline.country} – ${formatReleaseDate(r.date)}`);
  });

  it('sorts newest first and finds a release by slug, ignoring hidden ones', () => {
    const sorted = releasesNewestFirst();
    for (let i = 1; i < sorted.length; i++) expect(sorted[i - 1].date >= sorted[i].date).toBe(true);
    const shown = RELEASES.filter((r) => !r.hidden);
    expect(sorted.map((r) => r.slug).sort()).toEqual(shown.map((r) => r.slug).sort());
    for (const r of shown) expect(getRelease(r.slug)).toBe(r);
    for (const r of RELEASES.filter((r) => r.hidden)) expect(getRelease(r.slug), `${r.slug} is hidden, so it has no page`).toBeUndefined();
    expect(getRelease('does-not-exist')).toBeUndefined();
  });

  it('keeps hidden releases in the data, still valid, and lists them only in RELEASES', () => {
    const hidden = RELEASES.filter((r) => r.hidden).map((r) => r.slug);
    expect(visibleReleases().map((r) => r.slug)).not.toEqual(expect.arrayContaining(hidden.length ? hidden : ['x']));
    expect(RELEASES.length).toBeGreaterThanOrEqual(2);
  });

  it('currently hides the weekly progress summaries release (the owner asked for it to be hidden for now)', () => {
    expect(RELEASES.filter((r) => r.hidden).map((r) => r.slug)).toEqual(['weekly-progress-summaries-for-therapy-centres']);
  });

  it('strips formatting from phone numbers for tel links', () => {
    expect(telHref('+91 40 5555 0100')).toBe('tel:+914055550100');
  });
});

describe.skipIf(process.env.RELEASE_CHECK !== '1')('release-ready (run with RELEASE_CHECK=1 before launch)', () => {
  it('has no draft releases', () => {
    expect(RELEASES.filter((r) => r.draft).map((r) => r.slug)).toEqual([]);
  });
  it('has a real media contact', () => {
    expect(MEDIA_CONTACT.email).not.toMatch(/@example\.com$/);
  });
});
