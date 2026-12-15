import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { PressPage } from '@/components/pages/press/PressPage';
import { PRESS_PAGE, RELEASES, formatReleaseDate, releasesNewestFirst } from '@/components/pages/press/content';

vi.mock('@/components/shared/TextReveal', () => ({
  TextReveal: ({ as: Tag = 'h2', children }: { as?: 'h1' | 'h2'; children: React.ReactNode }) => <Tag>{children}</Tag>,
}));

afterEach(cleanup);
const sorted = releasesNewestFirst();
const cardLinks = (c: HTMLElement) => Array.from(c.querySelectorAll<HTMLAnchorElement>('a[href^="/press/"]')).filter((a) => !a.getAttribute('href')!.includes('#'));

describe('PressPage', () => {
  it('opens on the same gradient banner as the other pages, with no rule under it', () => {
    const { container } = render(<PressPage />);
    const banner = container.querySelector('section')!;
    expect(banner.getAttribute('style') ?? '').toContain('linear-gradient');
    expect(screen.getByRole('heading', { level: 1, name: PRESS_PAGE.title })).toBeInTheDocument();
    expect(banner.querySelector('div[aria-hidden="true"]'), 'no decorative rule under the heading').toBeNull();
  });

  it('keeps the hero to one line about who the page is for, without the contact sentence', () => {
    const { container } = render(<PressPage />);
    const hero = container.querySelector('section')!.textContent!;
    expect(hero).toContain('Announcements from CognitiveBotics for journalists, partners, and event organisers.');
    expect(hero).not.toContain('For interviews, spokespeople, or anything not listed here');
    expect(hero).not.toContain('contact our media team');
    expect(PRESS_PAGE.intro).toBe('Announcements from CognitiveBotics for journalists, partners, and event organisers.');
  });

  it('shows one card per release, newest first, each a single link to its release', () => {
    const { container } = render(<PressPage />);
    const links = cardLinks(container);
    expect(links.map((a) => a.getAttribute('href'))).toEqual(sorted.map((r) => `/press/${r.slug}`));
    for (const [i, a] of links.entries()) {
      expect(a.querySelector('h2')).toHaveTextContent(sorted[i].headline);
      expect(a.querySelector('time')).toHaveTextContent(formatReleaseDate(sorted[i].date));
      expect(a).toHaveTextContent(sorted[i].subheadline);
      expect(a).toHaveTextContent('Read more');
    }
  });

  it('lays the cards out with the same grid classes as the blog and case study lists', () => {
    const { container } = render(<PressPage />);
    const grid = cardLinks(container)[0].parentElement!;
    expect(grid.className).toContain('grid-cols-1');
    expect(grid.className).toContain('sm:grid-cols-2');
    expect(grid.className).toContain('lg:grid-cols-3');
  });

  it('shows one card for a single release', () => {
    const { container } = render(<PressPage releases={[RELEASES[0]]} />);
    expect(cardLinks(container)).toHaveLength(1);
  });

  it('still renders the banner and the media enquiries with no releases, and no empty grid', () => {
    const { container } = render(<PressPage releases={[]} />);
    expect(screen.getByRole('heading', { level: 1, name: PRESS_PAGE.title })).toBeInTheDocument();
    expect(cardLinks(container)).toHaveLength(0);
    expect(container.querySelector('[class*="grid-cols-1"]')).toBeNull();
    expect(screen.getByRole('heading', { level: 2, name: 'Media enquiries' })).toBeInTheDocument();
  });

  it('offers the media contact as info cards and links to the company description on the latest release', () => {
    render(<PressPage />);
    expect(screen.getByRole('link', { name: 'press@example.com' })).toHaveAttribute('href', 'mailto:press@example.com');
    expect(screen.getByRole('link', { name: 'Read our company description' })).toHaveAttribute('href', `/press/${sorted[0].slug}#about`);
  });
});
