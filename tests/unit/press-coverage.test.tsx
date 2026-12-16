import { cleanup, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { CoverageCard } from '@/components/pages/press/CoverageCard';
import { PressPage } from '@/components/pages/press/PressPage';
import { COVERAGE, SUMMARY_MAX, coverageNewestFirst, type CoverageItem } from '@/components/pages/press/coverage';
import { RELEASES, formatReleaseDate, releasesNewestFirst } from '@/components/pages/press/content';

vi.mock('@/components/shared/TextReveal', () => ({
  TextReveal: ({ as: Tag = 'h2', children }: { as?: 'h1' | 'h2'; children: React.ReactNode }) => <Tag>{children}</Tag>,
}));

afterEach(cleanup);
const item = COVERAGE[0];

describe('coverage content', () => {
  it('holds the BioSpectrum India article, as published', () => {
    expect(item.outlet).toBe('BioSpectrum India');
    expect(item.url).toBe('https://www.biospectrumindia.com/views/81/28980/indias-next-step-for-neurodivergent-children.html');
    expect(item.date).toBe('2026-12-09');
    expect(item.headline).toMatch(/^India.s next step for neurodivergent children$/);
    expect(item.author).toBe('Hunny Agarwal');
    expect(item.authorRole).toBe('Chief Business Officer');
  });

  it.each(COVERAGE.map((c) => [c.slug, c] as const))('%s follows the rules for a coverage entry', (_slug, c) => {
    expect(c.url, 'links to the original on the outlet’s own site').toMatch(/^https:\/\//);
    expect(() => formatReleaseDate(c.date)).not.toThrow();
    for (const field of [c.outlet, c.headline, c.author, c.authorRole, c.summary]) expect(field.trim().length).toBeGreaterThan(0);
    expect(c.summary.length, `summary is ${c.summary.length} characters`).toBeLessThanOrEqual(SUMMARY_MAX);
    expect(c.summary, 'the summary is our own words, not the headline repeated').not.toContain(c.headline);
    for (const s of [c.headline, c.summary, c.outlet, c.authorRole]) {
      expect(s, `ALL CAPS in: ${s}`).not.toMatch(/\b[A-Z]{4,}\b/);
    }
    const t = c.thumbnail!;
    expect(t, 'has thumbnail data').toBeDefined();
    expect(t.headline!.length, 'poster headline is 40 characters or fewer').toBeLessThanOrEqual(40);
    expect(t.subline!.length, 'poster sub-line is 60 characters or fewer').toBeLessThanOrEqual(60);
    expect(t.headline).toContain(t.highlight!);
  });

  it('has unique slugs and links, and lists the newest first', () => {
    expect(new Set(COVERAGE.map((c) => c.slug)).size).toBe(COVERAGE.length);
    expect(new Set(COVERAGE.map((c) => c.url)).size).toBe(COVERAGE.length);
    const sorted = coverageNewestFirst();
    for (let i = 1; i < sorted.length; i++) expect(sorted[i - 1].date >= sorted[i].date).toBe(true);
  });
});

describe('CoverageCard', () => {
  it('is one link that opens the original article in a new tab, safely, and says so', () => {
    render(<CoverageCard item={item} />);
    const link = screen.getByRole('link');
    expect(screen.getAllByRole('link')).toHaveLength(1);
    expect(link).toHaveAttribute('href', item.url);
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');
    expect(link).toHaveTextContent('(opens in a new tab)');
  });

  it('shows the type pill, the outlet and date, the headline, the byline and our summary under the thumbnail', () => {
    const { container } = render(<CoverageCard item={item} />);
    expect(container.querySelector('[data-testid="press-thumbnail"]')).not.toBeNull();
    expect(screen.getByText('News', { selector: 'span' }).className).toContain('rounded-full');
    expect(screen.getByText(item.outlet, { selector: 'span' })).toBeInTheDocument();
    const time = container.querySelector('time')!;
    expect(time).toHaveAttribute('datetime', item.date);
    expect(time).toHaveTextContent(formatReleaseDate(item.date));
    expect(screen.getByRole('heading', { level: 3, name: item.headline })).toBeInTheDocument();
    expect(screen.getByText(`By ${item.author}, ${item.authorRole}`)).toBeInTheDocument();
    expect(screen.getByText(item.summary)).toBeInTheDocument();
    expect(screen.getByText(`Read on ${item.outlet}`)).toBeInTheDocument();
  });

  it('is tagged News, like a release of that category, and never says In the news', () => {
    const { container } = render(<CoverageCard item={item} />);
    expect(item.thumbnail!.kind).toBe('news');
    expect(item.thumbnail!.art, 'keeps the reading mascot').toBe('reading');
    expect(container.textContent).not.toContain('In the news');
    expect(container.querySelector('[data-testid="press-thumbnail"]')).toHaveAttribute('data-kind', 'news');
  });

  it('can use a different heading level', () => {
    render(<CoverageCard item={item} as="h2" />);
    expect(screen.getByRole('heading', { level: 2, name: item.headline })).toBeInTheDocument();
  });
});

describe('PressPage listing with coverage', () => {
  const cardsOf = (c: HTMLElement) => Array.from(c.querySelectorAll('[data-testid="press-thumbnail"]')).map((t) => t.closest('a')!);
  // The data hides this entry for now, so these tests show it explicitly.
  const shown: CoverageItem = { ...item, hidden: false };

  it('lists the BioSpectrum article in the same grid as the releases, first, with no separate section', () => {
    const { container } = render(<PressPage coverage={[shown]} />);
    const cards = cardsOf(container);
    expect(cards).toHaveLength(releasesNewestFirst().length + 1);
    expect(cards[0]).toHaveAttribute('href', item.url);
    expect(cards.slice(1).map((a) => a.getAttribute('href'))).toEqual(releasesNewestFirst().map((r) => `/press/${r.slug}`));
    expect(new Set(cards.map((a) => a.parentElement)).size, 'one grid for every card').toBe(1);
    expect(screen.queryByRole('heading', { name: 'In the news' }), 'no separate section heading').toBeNull();
  });

  it('keeps a News pill and the outward cue on the coverage card, so visitors know it leaves the site', () => {
    const { container } = render(<PressPage coverage={[shown]} />);
    const first = cardsOf(container)[0];
    expect(within(first).getByText('News', { selector: 'span' })).toBeInTheDocument();
    expect(first).toHaveAttribute('target', '_blank');
    expect(first).toHaveAttribute('rel', 'noopener noreferrer');
    expect(first).toHaveTextContent(`Read on ${item.outlet}`);
    expect(first).toHaveTextContent('(opens in a new tab)');
    expect(within(first).getByRole('heading', { level: 2, name: item.headline })).toBeInTheDocument();
  });

  it('leaves out an entry that is hidden, and shows it again when the flag is off', () => {
    const hiddenOne = render(<PressPage coverage={[{ ...item, hidden: true }]} />);
    expect(hiddenOne.container.querySelector(`a[href="${item.url}"]`)).toBeNull();
    cleanup();
    const back = render(<PressPage coverage={[{ ...item, hidden: false }]} />);
    expect(back.container.querySelector(`a[href="${item.url}"]`)).not.toBeNull();
  });

  it('shows only what the data does not hide, by default', () => {
    const { container } = render(<PressPage />);
    for (const c of COVERAGE) expect(!!container.querySelector(`a[href="${c.url}"]`), c.slug).toBe(!c.hidden);
    for (const r of RELEASES) expect(!!container.querySelector(`a[href="/press/${r.slug}"]`), r.slug).toBe(!r.hidden);
  });

  it('shows only the releases when there is no coverage, and only the coverage when there are no releases', () => {
    const none = render(<PressPage coverage={[]} />);
    expect(cardsOf(none.container)).toHaveLength(releasesNewestFirst().length);
    expect(none.container.querySelector('a[target="_blank"]')).toBeNull();
    cleanup();
    const only = render(<PressPage releases={[]} coverage={[shown]} />);
    expect(cardsOf(only.container)).toHaveLength(1);
  });

  it('orders by date when nothing is pinned', () => {
    const plain: CoverageItem = { ...item, slug: 'plain', url: 'https://example.org/plain', date: '2026-01-05', featured: false, hidden: false };
    const { container } = render(<PressPage coverage={[plain]} />);
    const cards = cardsOf(container);
    expect(cards[cards.length - 1]).toHaveAttribute('href', 'https://example.org/plain');
  });

  it('never opens a release in a new tab, and always opens coverage in one', () => {
    const { container } = render(<PressPage coverage={[shown]} />);
    for (const a of cardsOf(container)) {
      const external = a.getAttribute('href')!.startsWith('https://');
      expect(a.hasAttribute('target')).toBe(external);
    }
  });
});
