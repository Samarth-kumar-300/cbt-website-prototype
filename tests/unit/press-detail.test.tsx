import { cleanup, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { blogContent } from '@/components/pages/blog/content';
import { KIND_LABEL, resolveThumbnail } from '@/components/pages/press/thumbnail/resolve';
import { PressDetailPage } from '@/components/pages/press/PressDetailPage';
import { BOILERPLATE, MEDIA_CONTACT, RELEASES, formatDateline, formatReleaseDate, type Release } from '@/components/pages/press/content';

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

  it('follows the release structure in order, with the key facts inside Body section 1', () => {
    const { container } = render(<PressDetailPage release={release} />);
    expect(screen.queryByRole('complementary')).toBeNull();
    const article = container.querySelector('article')!;
    const text = article.textContent!;
    const h = release.context.highlights!;
    const order = [
      formatDateline(release),
      release.lead,
      release.context.heading,
      release.context.intro ?? release.context.heading,
      h[0].label,
      h[2].label,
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

  it('shows each block in the form the site uses for it: numbered timeline for steps, tick panel for bullets', () => {
    const { container } = render(<PressDetailPage release={release} />);
    expect(screen.getByRole('heading', { level: 2, name: release.context.heading })).toBeInTheDocument();
    for (const b of release.context.blocks) {
      const heading = screen.getByRole('heading', { level: 3, name: b.heading });
      const block = heading.parentElement!;
      if (b.steps) {
        expect(block.querySelector('ol')!.querySelectorAll('li')).toHaveLength(b.steps.length);
        expect(block.querySelectorAll('[data-node]')).toHaveLength(b.steps.length);
      }
      if (b.bullets) {
        const items = block.querySelectorAll('ul li');
        expect(items).toHaveLength(b.bullets.length);
        for (const li of items) expect(li.querySelector('svg')).not.toBeNull();
      }
    }
    expect(container.querySelectorAll('article [class*="sm:grid-cols-3"] li')).toHaveLength(3);
  });

  it('sets the quote on a gradient band, like the sections on the Parents page', () => {
    const { container } = render(<PressDetailPage release={release} />);
    const band = container.querySelector('figure')!.closest('section')!;
    expect(band.getAttribute('style') ?? '').toContain('linear-gradient');
  });

  it('shows the next-step links as cards, and About as a panel', () => {
    const { container } = render(<PressDetailPage release={release} />);
    for (const l of release.nextSteps.links) expect(screen.getByRole('link', { name: l.label })).toHaveAttribute('href', l.href);
    expect(container.querySelector('#about')!.className).toContain('bg-brand-subtle-bg');
  });

  it('adds no controls beyond the structure: the page has links to read and nothing to click that is not a link', () => {
    render(<PressDetailPage release={release} />);
    expect(screen.queryAllByRole('button')).toHaveLength(0);
  });

  it('keeps the paragraphs of a section close together, closer than the gap between sections', () => {
    render(<PressDetailPage release={release} more={[]} />);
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

  it('ends like a blog post: more releases when there are others, then the closing call-to-action', () => {
    render(<PressDetailPage release={release} />);
    const other = RELEASES.find((r) => r.slug !== release.slug)!;
    expect(screen.getByRole('heading', { level: 2, name: 'More press releases' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 3, name: other.headline })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: blogContent.cta.heading })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: blogContent.cta.label })).toHaveAttribute('href', blogContent.cta.href);
  });
});

describe('PressDetailPage with no other releases', () => {
  it('leaves out the More press releases row', () => {
    render(<PressDetailPage release={RELEASES[0]} more={[]} />);
    expect(screen.queryByRole('heading', { name: 'More press releases' })).toBeNull();
  });
});

// Content will come from a CMS, so the page has to cope with what an editor can legitimately enter.
describe('PressDetailPage with editor-entered content', () => {
  const base = RELEASES[0];
  const many = (n: number): Release[] => Array.from({ length: n }, (_, i) => ({ ...base, slug: `later-${i}` }));

  it('shows only the three newest other releases, however many there are', () => {
    const { container } = render(<PressDetailPage release={base} more={many(29)} />);
    expect(container.querySelectorAll('a[href^="/press/later-"]')).toHaveLength(3);
  });

  it('shows no key-facts strip, and no empty box, when a release has none', () => {
    const none = { ...base, context: { ...base.context, highlights: [] } };
    const { container } = render(<PressDetailPage release={none} more={[]} />);
    expect(container.querySelector('[class*="sm:grid-cols-3"]')).toBeNull();
    const omitted = { ...base, context: { heading: base.context.heading, blocks: base.context.blocks } } as Release;
    const again = render(<PressDetailPage release={omitted} more={[]} />);
    expect(again.container.querySelector('[class*="sm:grid-cols-3"]')).toBeNull();
  });
});
