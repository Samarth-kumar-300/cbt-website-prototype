import { describe, expect, it } from 'vitest';
import {
  BOILERPLATE,
  MEDIA_CONTACT,
  RELEASES,
  formatDateline,
  formatReleaseDate,
  getRelease,
  releasesNewestFirst,
  telHref,
  wordCount,
} from '@/components/pages/press/content';

/** "January 14, 2027" back to "2027-01-14", to check a step date is a real, well-formed Month day, year date. */
function isoOf(kicker: string): string {
  const m = /^([A-Z][a-z]+) (\d{1,2}), (\d{4})$/.exec(kicker);
  if (!m) throw new Error(`Not a Month day, year date: ${kicker}`);
  const month = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'].indexOf(m[1]) + 1;
  if (!month) throw new Error(`Unknown month: ${kicker}`);
  return `${m[3]}-${String(month).padStart(2, '0')}-${m[2].padStart(2, '0')}`;
}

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

  it.each(RELEASES.map((r) => [r.id, r] as const))('%s follows the release structure', (_id, r) => {
    expect(r.headline.length, 'headline under 100 characters').toBeLessThan(100);
    const lead = wordCount(r.lead);
    expect(lead, `lead is ${lead} words`).toBeGreaterThanOrEqual(25);
    expect(lead, `lead is ${lead} words`).toBeLessThanOrEqual(50);
    expect(r.nextSteps.links.length, '1 or 2 links').toBeGreaterThanOrEqual(1);
    expect(r.nextSteps.links.length, '1 or 2 links').toBeLessThanOrEqual(2);
    for (const l of r.nextSteps.links) expect(l.label.length, `"${l.label}" fits a button on a phone`).toBeLessThanOrEqual(24);
    expect(r.id).toMatch(/^CB-\d{4}-\d{2}$/);
    expect(r.notice).toBe('For immediate release');
    expect(r.context.blocks.length).toBeGreaterThan(0);
    expect(() => formatReleaseDate(r.date)).not.toThrow();
  });

  it.each(RELEASES.map((r) => [r.id, r] as const))('%s has three short key facts and well-formed blocks', (_id, r) => {
    const facts = r.context.highlights ?? [];
    expect([0, 3], 'none or three key facts').toContain(facts.length);
    for (const h of facts) {
      expect(h.value.length, `"${h.value}" fits a tile`).toBeLessThanOrEqual(8);
      expect(h.label.length, `"${h.label}" fits a tile`).toBeLessThanOrEqual(40);
    }
    for (const b of r.context.blocks) {
      expect(Boolean(b.bullets) && Boolean(b.steps), `"${b.heading}" has bullets or steps, not both`).toBe(false);
      for (const s of b.steps ?? []) expect(() => formatReleaseDate(isoOf(s.kicker))).not.toThrow();
    }
  });

  it('keeps the boilerplate between 75 and 100 words', () => {
    const n = wordCount(BOILERPLATE);
    expect(n, `boilerplate is ${n} words`).toBeGreaterThanOrEqual(75);
    expect(n, `boilerplate is ${n} words`).toBeLessThanOrEqual(100);
  });

  it('uses unique slugs and ids', () => {
    expect(new Set(RELEASES.map((r) => r.slug)).size).toBe(RELEASES.length);
    expect(new Set(RELEASES.map((r) => r.id)).size).toBe(RELEASES.length);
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

  it('sorts newest first and finds a release by slug', () => {
    const sorted = releasesNewestFirst();
    for (let i = 1; i < sorted.length; i++) expect(sorted[i - 1].date >= sorted[i].date).toBe(true);
    expect(getRelease(RELEASES[0].slug)).toBe(RELEASES[0]);
    expect(getRelease('does-not-exist')).toBeUndefined();
  });

  it('strips formatting from phone numbers for tel links', () => {
    expect(telHref('+91 40 5555 0100')).toBe('tel:+914055550100');
  });
});

describe.skipIf(process.env.RELEASE_CHECK !== '1')('release-ready (run with RELEASE_CHECK=1 before launch)', () => {
  it('has no draft releases', () => {
    expect(RELEASES.filter((r) => r.draft).map((r) => r.id)).toEqual([]);
  });
  it('has a real media contact', () => {
    expect(MEDIA_CONTACT.email).not.toMatch(/@example\.com$/);
  });
});
