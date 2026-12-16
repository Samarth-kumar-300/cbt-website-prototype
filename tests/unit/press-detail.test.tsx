import { cleanup, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { KIND_LABEL, resolveThumbnail } from '@/components/pages/press/thumbnail/resolve';
import { PressDetailPage } from '@/components/pages/press/PressDetailPage';
import { BOILERPLATE, MEDIA_CONTACT, RELEASES, formatDateline, formatReleaseDate } from '@/components/pages/press/content';

vi.mock('@/components/shared/TextReveal', () => ({
  TextReveal: ({ as: Tag = 'h2', children }: { as?: 'h1' | 'h2'; children: React.ReactNode }) => <Tag>{children}</Tag>,
}));

afterEach(cleanup);
const squash = (s: string) => s.replace(/\s+/g, '');

describe.each(RELEASES.map((r) => [r.slug, r] as const))('PressDetailPage %s', (_id, release) => {
  it('opens on a gradient banner that holds only what the structure puts there: breadcrumb, notice, date, headline, subheadline', () => {
    const { container } = render(<PressDetailPage release={release} />);
    const banner = container.querySelector('section')!;
    expect(banner.getAttribute('style') ?? '').toContain('linear-gradient');
    expect(banner.querySelector('[class*="border-y"]'), 'no rule line under the heading').toBeNull();
    const crumbs = within(screen.getByRole('navigation', { name: 'Breadcrumb' }));
    expect(crumbs.getByRole('link', { name: 'Press releases' })).toHaveAttribute('href', '/press');
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
    // Information architecture guard: nothing else may creep into the banner.
    const expected = ['Press releases', '/', KIND_LABEL[resolveThumbnail(release).kind], release.notice, formatReleaseDate(release.date), release.headline, release.subheadline].join('');
    expect(squash(banner.textContent!)).toBe(squash(expected));
  });

  it('has no mascot or illustration in the banner: only text', () => {
    const { container } = render(<PressDetailPage release={release} />);
    const banner = container.querySelector('section')!;
    expect(banner.querySelector('img, svg, picture, canvas, video'), 'no image or graphic in the banner').toBeNull();
  });

  it('shows no reference number anywhere on the page', () => {
    const { container } = render(<PressDetailPage release={release} />);
    expect(container.textContent).not.toMatch(/CB-\d{4}/);
  });

  it('follows the release structure in order, with the quote on the side', () => {
    const { container } = render(<PressDetailPage release={release} />);
    const article = container.querySelector('article')!;
    const text = article.textContent!;
    const order = [
      formatDateline(release),
      release.lead,
      release.context.heading,
      release.context.intro ?? release.context.heading,
      release.context.blocks[0].heading,
      release.quote.text,
      release.nextSteps.heading,
      'About CognitiveBotics',
      BOILERPLATE,
      'Media contact',
      MEDIA_CONTACT.email,
    ].map((s) => text.indexOf(s));
    order.forEach((i, n) => expect(i, `part ${n} is present`).toBeGreaterThanOrEqual(0));
    expect([...order].sort((a, b) => a - b)).toEqual(order);
    expect(article.querySelector('#about')).not.toBeNull();
    expect(article.querySelector('#media-contact')).not.toBeNull();
  });

  it('is text only: no cards, panels, buttons, stat strips, timelines or icons in the article', () => {
    const { container } = render(<PressDetailPage release={release} />);
    const article = container.querySelector('article')!;
    expect(article.querySelector('svg, img'), 'no icons or pictures').toBeNull();
    expect(article.querySelector('[class*="bg-brand-subtle-bg"], [class*="rounded-[20px]"], [class*="rounded-[24px]"]'), 'no panels or cards').toBeNull();
    expect(article.querySelector('[class*="sm:grid-cols-3"], [data-node], ol'), 'no stat strip or timeline').toBeNull();
    for (const b of release.context.blocks) {
      const block = screen.getByRole('heading', { level: 3, name: b.heading }).parentElement!;
      if (b.bullets) expect(block.querySelectorAll('ul li')).toHaveLength(b.bullets.length);
    }
  });

  it('puts the quote on the side, after Body section 1 in reading order, as text', () => {
    const { container } = render(<PressDetailPage release={release} />);
    const side = screen.getByRole('complementary', { name: 'Quote and media' });
    expect(side).toHaveAttribute('data-format', release.format);
    expect(side.querySelector('blockquote')).toHaveTextContent(release.quote.text);
    expect(container.querySelectorAll('section[style*="linear-gradient"]'), 'only the banner has a gradient').toHaveLength(1);
    const article = container.querySelector('article')!;
    const text = article.textContent!;
    expect(text.indexOf(release.context.heading)).toBeLessThan(text.indexOf(release.quote.text));
    expect(text.indexOf(release.quote.text)).toBeLessThan(text.indexOf(release.nextSteps.heading));
  });

  it('shows a video on the side for a video release only, above the quote', () => {
    const { container } = render(<PressDetailPage release={release} />);
    const side = screen.getByRole('complementary', { name: 'Quote and media' });
    const video = side.querySelector('video');
    if (release.format === 'video') {
      expect(video).not.toBeNull();
      expect(video!.compareDocumentPosition(side.querySelector('blockquote')!) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
      expect(within(side).getByText(release.video!.caption)).toBeInTheDocument();
    } else {
      expect(container.querySelector('video')).toBeNull();
    }
  });

  it('shows the next-step links as plain text links, and About as plain text', () => {
    const { container } = render(<PressDetailPage release={release} />);
    for (const l of release.nextSteps.links) expect(screen.getByRole('link', { name: l.label })).toHaveAttribute('href', l.href);
    expect(container.querySelector('#about')!.className).not.toContain('bg-');
  });

  it('adds no controls beyond the structure: the page has links to read and nothing to click that is not a link', () => {
    render(<PressDetailPage release={release} />);
    expect(screen.queryAllByRole('button')).toHaveLength(0);
  });

  it('keeps the paragraphs of a section close together, closer than the gap between sections', () => {
    render(<PressDetailPage release={release} />);
    for (const text of release.nextSteps.paragraphs) {
      const group = screen.getByText(text).parentElement!;
      expect(group.className, 'paragraph group uses a tight gap').toMatch(/\bgap-3\b/);
      expect(group.className).toMatch(/lg:gap-4\b/);
    }
  });

  it('describes the release for search engines as a NewsArticle with a breadcrumb', () => {
    const { container } = render(<PressDetailPage release={release} />);
    const json = JSON.parse(container.querySelector('script[type="application/ld+json"]')!.textContent!);
    expect(json['@graph'].map((n: { '@type': string }) => n['@type'])).toEqual(['NewsArticle', 'BreadcrumbList']);
    expect(json['@graph'][0].headline).toBe(release.headline);
    expect(json['@graph'][0].datePublished).toBe(release.date);
  });

  it('ends with the media contact: no more-releases row and no closing call-to-action', () => {
    render(<PressDetailPage release={release} />);
    expect(screen.queryByRole('heading', { name: 'More press releases' })).toBeNull();
    expect(screen.queryByRole('link', { name: 'Book a demo' })).toBeNull();
  });
});
