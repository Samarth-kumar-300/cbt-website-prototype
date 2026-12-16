import { cleanup, render } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { RELEASES } from '@/components/pages/press/content';
import { COVERAGE } from '@/components/pages/press/coverage';
import { HEADLINE_MAX, HEADLINE_TIERS, SUBLINE_MAX, fitHeadline, fitSubline, headlineTier, splitHighlight } from '@/components/pages/press/thumbnail/fit';
import { ReleaseThumbnail } from '@/components/pages/press/thumbnail/ReleaseThumbnail';
import { KINDS, resolveThumbnail } from '@/components/pages/press/thumbnail/resolve';
import { LIGHT_CASES, STRESS_CASES } from '@/components/pages/press/thumbnail/samples';
import { MASCOTS } from '@/components/pages/press/thumbnail/art';
import { GEOMETRY, THEMES } from '@/components/pages/press/thumbnail/tokens';

afterEach(cleanup);

describe('fitHeadline', () => {
  it('collapses spaces and leaves a short headline alone', () => {
    expect(fitHeadline('  Weekly   progress  ')).toBe('Weekly progress');
    expect(fitHeadline('')).toBe('');
  });
  it('cuts a long headline at a word boundary, within the limit, with an ellipsis and no dangling punctuation', () => {
    const long = 'CognitiveBotics announces a brand new programme, built with therapists, schools, and families across the country';
    const out = fitHeadline(long);
    expect(out.length).toBeLessThanOrEqual(HEADLINE_MAX);
    expect(out.endsWith('…')).toBe(true);
    const body = out.slice(0, -1);
    expect(long.startsWith(body)).toBe(true);
    expect(long[body.length]).toBe(' ');
    expect(body).not.toMatch(/[\s,;:.\-–]$/);
  });
  it('hard-cuts a single very long word instead of overflowing', () => {
    const out = fitHeadline('A'.repeat(200));
    expect(out.length).toBeLessThanOrEqual(HEADLINE_MAX);
    expect(out.endsWith('…')).toBe(true);
  });
});

describe('fitSubline', () => {
  it('trims, collapses spaces and cuts at the limit', () => {
    expect(fitSubline('  A short line  ')).toBe('A short line');
    expect(fitSubline('word '.repeat(60)).length).toBeLessThanOrEqual(SUBLINE_MAX);
    expect(fitSubline('')).toBeUndefined();
    expect(fitSubline(undefined)).toBeUndefined();
  });
});

describe('headlineTier', () => {
  it('steps the size down as the headline gets longer, and the line limit up', () => {
    expect(headlineTier(10)).toBe('xl');
    expect(headlineTier(20)).toBe('xl');
    expect(headlineTier(21)).toBe('lg');
    expect(headlineTier(30)).toBe('lg');
    expect(headlineTier(31)).toBe('md');
    expect(headlineTier(38)).toBe('md');
    expect(headlineTier(39)).toBe('sm');
    expect(headlineTier(HEADLINE_MAX)).toBe('sm');
    const sizes = ['xl', 'lg', 'md', 'sm'].map((t) => HEADLINE_TIERS[t as keyof typeof HEADLINE_TIERS].size);
    expect([...sizes].sort((a, b) => b - a)).toEqual(sizes);
  });
});

describe('splitHighlight', () => {
  it('splits the headline around the highlighted phrase', () => {
    expect(splitHighlight('Weekly progress summaries for centres', 'progress summaries')).toEqual(['Weekly ', 'progress summaries', ' for centres']);
    expect(splitHighlight('Launch day', 'Launch')).toEqual(['', 'Launch', ' day']);
  });
  it('ignores a phrase that is not in the headline, is empty or differs in case', () => {
    expect(splitHighlight('Weekly progress', 'monthly')).toBeNull();
    expect(splitHighlight('Weekly progress', '')).toBeNull();
    expect(splitHighlight('Weekly progress', undefined)).toBeNull();
    expect(splitHighlight('Weekly progress', 'WEEKLY')).toBeNull();
  });
});

describe('resolveThumbnail', () => {
  const release = { headline: 'CognitiveBotics adds weekly progress summaries for therapy centres' };
  it('gives a release with no thumbnail data a sensible thumbnail from its own headline', () => {
    const t = resolveThumbnail(release);
    expect(t.kind).toBe('news');
    expect(t.art).toBe('plane');
    expect(t.headline.length).toBeLessThanOrEqual(HEADLINE_MAX);
    expect(t.headline.startsWith('CognitiveBotics adds weekly')).toBe(true);
    expect(t.subline).toBeUndefined();
    expect(t.highlight).toBeUndefined();
  });
  it('picks the default art for each kind', () => {
    expect(resolveThumbnail({ ...release, thumbnail: { kind: 'product' } }).art).toBe('wave');
    expect(resolveThumbnail({ ...release, thumbnail: { kind: 'event' } }).art).toBe('family');
    expect(resolveThumbnail({ ...release, thumbnail: { kind: 'insight' } }).art).toBe('reading');
    expect(resolveThumbnail({ ...release, thumbnail: { kind: 'news' } }).art).toBe('plane');
  });
  it('lets the editor choose the art, and falls back to plain for a photo with no image', () => {
    expect(resolveThumbnail({ ...release, thumbnail: { kind: 'news', art: 'reading' } }).art).toBe('reading');
    expect(resolveThumbnail({ ...release, thumbnail: { art: 'photo' } }).art).toBe('plain');
    const photo = resolveThumbnail({ ...release, thumbnail: { art: 'photo', image: '/images/blog/banner-01.webp' } });
    expect(photo.art).toBe('photo');
    expect(photo.image).toBe('/images/blog/banner-01.webp');
  });
  it('survives values the type does not allow, as a CMS could send them', () => {
    const t = resolveThumbnail({ ...release, thumbnail: { kind: 'bogus', art: 'nonsense', headline: '   ', highlight: 'not in it', subline: '' } as never });
    expect(KINDS).toContain(t.kind);
    expect(t.kind).toBe('news');
    expect(t.art).toBe('plane');
    expect(t.headline.startsWith('CognitiveBotics adds')).toBe(true);
    expect(t.highlight).toBeUndefined();
    expect(t.subline).toBeUndefined();
  });
  it('is dark unless the editor chooses light, and ignores a look it does not know', () => {
    expect(resolveThumbnail(release).theme).toBe('dark');
    expect(resolveThumbnail({ ...release, thumbnail: { theme: 'light' } }).theme).toBe('light');
    expect(resolveThumbnail({ ...release, thumbnail: { theme: 'dark' } }).theme).toBe('dark');
    expect(resolveThumbnail({ ...release, thumbnail: { theme: 'neon' } as never }).theme).toBe('dark');
  });
  it('uses the thumbnail headline instead of the title, and keeps a highlight that is in it', () => {
    const t = resolveThumbnail({ ...release, thumbnail: { headline: 'Weekly progress summaries', highlight: 'progress summaries' } });
    expect(t.headline).toBe('Weekly progress summaries');
    expect(t.highlight).toBe('progress summaries');
  });
});

describe('ReleaseThumbnail', () => {
  const base = { headline: 'Full release headline that is long', thumbnail: { kind: 'product', headline: 'Weekly progress summaries', highlight: 'progress summaries', subline: 'A one-page view of each child’s practice', art: 'wave' } } as const;
  const root = (c: HTMLElement) => c.querySelector('[data-testid="press-thumbnail"]') as HTMLElement;

  it('is a decorative 16:9 poster that scales with its own width and is hidden from screen readers', () => {
    const { container } = render(<ReleaseThumbnail release={base} />);
    const el = root(container);
    expect(el.getAttribute('aria-hidden')).toBe('true');
    expect(el.className).toContain('aspect-[16/9]');
    expect(el.getAttribute('style')).toContain('container-type: inline-size');
    expect(el.dataset.kind).toBe('product');
    expect(el.dataset.art).toBe('wave');
  });
  it('shows the white logo, the two-tone headline and the sub-line in fixed places, with no type badge', () => {
    const { container } = render(<ReleaseThumbnail release={base} />);
    expect(container.querySelector('img[data-part="logo"]')!.getAttribute('src')).toContain('logo-white');
    expect(container.querySelector('[data-part="headline"]')!.textContent).toBe('Weekly progress summaries');
    expect(container.querySelector('[data-part="highlight"]')!.textContent).toBe('progress summaries');
    expect(container.querySelector('[data-part="subline"]')!.textContent).toBe('A one-page view of each child’s practice');
    expect(container.querySelector('[data-part="badge"]'), 'the type is shown by the pill under the thumbnail').toBeNull();
    expect(container.querySelector('[data-part="text"] ~ span svg, [data-part="badge"]')).toBeNull();
  });
  it('leaves out the sub-line when there is none, and the highlight when it does not match', () => {
    const { container } = render(<ReleaseThumbnail release={{ ...base, thumbnail: { ...base.thumbnail, subline: undefined, highlight: 'missing' } }} />);
    expect(container.querySelector('[data-part="subline"]')).toBeNull();
    expect(container.querySelector('[data-part="highlight"]')).toBeNull();
    expect(container.querySelector('[data-part="headline"]')!.textContent).toBe('Weekly progress summaries');
  });
  it.each([
    ['plane', 'contact-hero'],
    ['wave', 'mascot-waving'],
    ['reading', 'clinical-mascot-v2'],
    ['family', 'hero-child-and-mascot-v2'],
    ['plain', 'symbol'],
  ] as const)('draws the %s art from %s', (art, file) => {
    const { container } = render(<ReleaseThumbnail release={{ ...base, thumbnail: { ...base.thumbnail, art } }} />);
    const img = container.querySelector('img[data-part="art"]')!;
    expect(decodeURIComponent(img.getAttribute('src')!)).toContain(file);
    expect(img.getAttribute('alt')).toBe('');
    expect(root(container).dataset.art).toBe(art);
  });
  it('draws a supplied photo on the right', () => {
    const { container } = render(<ReleaseThumbnail release={{ ...base, thumbnail: { ...base.thumbnail, art: 'photo', image: '/images/blog/banner-01.webp' } }} />);
    expect(decodeURIComponent(container.querySelector('img[data-part="art"]')!.getAttribute('src')!)).toContain('banner-01');
    expect(root(container).dataset.art).toBe('photo');
  });
  it('steps the headline size down and the line limit up for a long headline, and cuts one that is too long', () => {
    const short = render(<ReleaseThumbnail release={{ headline: 'x', thumbnail: { headline: 'Launch day' } }} />);
    const shortEl = short.container.querySelector('[data-part="headline"]') as HTMLElement;
    expect(root(short.container).dataset.tier).toBe('xl');
    expect(shortEl.dataset.lines).toBe(String(HEADLINE_TIERS.xl.lines));
    cleanup();
    const long = render(<ReleaseThumbnail release={{ headline: 'x', thumbnail: { headline: 'word '.repeat(60) } }} />);
    const longEl = long.container.querySelector('[data-part="headline"]') as HTMLElement;
    expect(root(long.container).dataset.tier).toBe('sm');
    expect(longEl.dataset.lines).toBe(String(HEADLINE_TIERS.sm.lines));
    expect(longEl.textContent!.length).toBeLessThanOrEqual(HEADLINE_MAX);
    expect(longEl.textContent!.endsWith('…')).toBe(true);
  });
  it('renders every stress case without throwing', () => {
    for (const c of STRESS_CASES) {
      const { container } = render(<ReleaseThumbnail release={c.release} />);
      expect(root(container), c.id).not.toBeNull();
      cleanup();
    }
    expect(STRESS_CASES.length).toBeGreaterThanOrEqual(12);
  });
});

describe('illustration size', () => {
  const POSTER_HEIGHT = 56.25; // a 16:9 poster is 56.25cqw tall
  it('keeps every mascot clear of the text zone, big enough to fill the right side and not so big that it crowds the poster', () => {
    for (const [pose, m] of Object.entries(MASCOTS)) {
      const left = 100 - m!.right - m!.width;
      const height = (m!.width * m!.h) / m!.w;
      expect(left, `${pose} starts clear of the text zone`).toBeGreaterThanOrEqual(GEOMETRY.artMinLeft);
      expect(height, `${pose} is at least 55% of the poster height`).toBeGreaterThanOrEqual(POSTER_HEIGHT * 0.55);
      expect(height, `${pose} is at most 80% of the poster height (${height.toFixed(1)} of ${POSTER_HEIGHT})`).toBeLessThanOrEqual(POSTER_HEIGHT * 0.8);
    }
    expect(GEOMETRY.padX + GEOMETRY.zoneWidth, 'the text zone ends before the art starts').toBeLessThan(GEOMETRY.artMinLeft);
  });
});

describe('light version', () => {
  const rel = { headline: 'x', thumbnail: { kind: 'product', headline: 'Weekly progress summaries', highlight: 'progress summaries', subline: 'A one-page view', art: 'wave' } } as const;
  const root = (c: HTMLElement) => c.querySelector('[data-testid="press-thumbnail"]') as HTMLElement;

  it('is dark by default', () => {
    const { container } = render(<ReleaseThumbnail release={rel} />);
    expect(root(container).dataset.theme).toBe('dark');
    expect(container.querySelector('img[data-part="logo"]')!.getAttribute('src')).toContain('logo-white');
  });
  it('can be drawn light, with the colour logo and a dark headline', () => {
    const { container } = render(<ReleaseThumbnail release={rel} theme="light" />);
    expect(root(container).dataset.theme).toBe('light');
    const logo = container.querySelector('img[data-part="logo"]')!.getAttribute('src')!;
    expect(logo).toContain('logo.svg');
    expect(logo).not.toContain('logo-white');
    expect((container.querySelector('[data-part="headline"]') as HTMLElement).style.color).toBe('rgb(16, 73, 76)');
    expect((container.querySelector('[data-part="highlight"]') as HTMLElement).style.color).toBe('rgb(161, 77, 165)');
  });
  it('has a flat solid background, with no gradient or glow, while the dark look keeps its depth', () => {
    const light = render(<ReleaseThumbnail release={rel} theme="light" />);
    const style = root(light.container).getAttribute('style')!;
    expect(style).not.toContain('gradient');
    expect(style).toContain('background: rgb(244, 228, 245)');
    expect(THEMES.light.background).toBe('#f4e4f5');
    cleanup();
    const dark = render(<ReleaseThumbnail release={rel} theme="dark" />);
    expect(root(dark.container).getAttribute('style')).toContain('gradient');
  });
  it('takes its look from the release when no theme is passed, and a passed theme wins', () => {
    const lightRelease = { ...rel, thumbnail: { ...rel.thumbnail, theme: 'light' } } as const;
    const fromData = render(<ReleaseThumbnail release={lightRelease} />);
    expect(root(fromData.container).dataset.theme).toBe('light');
    expect(fromData.container.querySelector('img[data-part="logo"]')!.getAttribute('src')).toContain('logo.svg');
    cleanup();
    const forced = render(<ReleaseThumbnail release={lightRelease} theme="dark" />);
    expect(root(forced.container).dataset.theme).toBe('dark');
  });
  it('draws every light sample without throwing', () => {
    for (const c of LIGHT_CASES) {
      const { container } = render(<ReleaseThumbnail release={c.release} theme="light" />);
      expect(root(container), c.id).not.toBeNull();
      cleanup();
    }
    expect(LIGHT_CASES.length).toBeGreaterThanOrEqual(6);
  });
});

describe('the dummy releases', () => {
  it.each(RELEASES.map((r) => [r.slug, r] as const))('%s has authored thumbnail data that follows the rules', (_id, r) => {
    const t = r.thumbnail!;
    expect(t, 'has thumbnail data').toBeDefined();
    expect(KINDS).toContain(t.kind);
    expect(t.headline!.length, 'headline is 40 characters or fewer').toBeLessThanOrEqual(40);
    expect(t.subline!.length, 'sub-line is 60 characters or fewer').toBeLessThanOrEqual(60);
    expect(t.headline).toContain(t.highlight!);
  });

  it('tags the release that is shown as News (the owner chose the categories: News, Product, Event, Insight)', () => {
    const shown = RELEASES.filter((r) => !r.hidden);
    expect(shown.length).toBeGreaterThan(0);
    for (const r of shown) expect(resolveThumbnail(r).kind, r.slug).toBe('news');
  });

  it('keeps every thumbnail on the list dark (the light look stays available but is not used)', () => {
    const all = [...RELEASES, ...COVERAGE].map((x) => resolveThumbnail(x).theme);
    expect(all.length).toBeGreaterThan(0);
    expect(all.every((t) => t === 'dark')).toBe(true);
  });
});
