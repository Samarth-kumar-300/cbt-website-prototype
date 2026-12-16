import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { AboutText } from '@/components/pages/press/AboutText';
import { BulletList } from '@/components/pages/press/BulletList';
import { ContactText } from '@/components/pages/press/ContactText';
import { SideQuote } from '@/components/pages/press/SideQuote';
import { SideVideo } from '@/components/pages/press/SideVideo';
import { TextLinks } from '@/components/pages/press/TextLinks';
import { BOILERPLATE, MEDIA_CONTACT, RELEASES } from '@/components/pages/press/content';

afterEach(cleanup);

describe('BulletList', () => {
  it('is plain bullets: one list item each, no icons', () => {
    const { container } = render(<BulletList items={['One', 'Two', 'Three']} />);
    expect(screen.getAllByRole('listitem')).toHaveLength(3);
    expect(container.querySelector('svg, img')).toBeNull();
    expect(container.querySelector('ul')!.className).toContain('list-disc');
  });
});

describe('TextLinks', () => {
  it('shows plain text links, with no buttons or arrows', () => {
    const { container } = render(<TextLinks links={[{ label: 'Read our research', href: '/research' }, { label: 'See how it works', href: '/therapy-centres' }]} />);
    expect(screen.getByRole('link', { name: 'Read our research' })).toHaveAttribute('href', '/research');
    expect(screen.getByRole('link', { name: 'See how it works' })).toHaveAttribute('href', '/therapy-centres');
    expect(screen.queryAllByRole('button')).toHaveLength(0);
    expect(container.querySelector('svg')).toBeNull();
    for (const a of container.querySelectorAll('a')) expect(a.className).not.toContain('rounded-full');
  });
  it('opens external links safely in a new tab and internal ones in the same tab', () => {
    render(<TextLinks links={[{ label: 'Inside', href: '/research' }, { label: 'Outside', href: 'https://example.org/page' }]} />);
    expect(screen.getByRole('link', { name: 'Inside' })).not.toHaveAttribute('target');
    const outside = screen.getByRole('link', { name: 'Outside' });
    expect(outside).toHaveAttribute('target', '_blank');
    expect(outside).toHaveAttribute('rel', 'noopener noreferrer');
  });
});

describe('AboutText', () => {
  it('is a heading and the boilerplate, with no panel, logo or button', () => {
    const { container } = render(<AboutText />);
    expect(screen.getByRole('heading', { level: 2, name: 'About CognitiveBotics' })).toBeInTheDocument();
    expect(screen.getByText(BOILERPLATE)).toBeInTheDocument();
    expect(container.querySelector('#about')).not.toBeNull();
    expect(container.querySelector('#about')!.className).not.toContain('bg-');
    expect(container.querySelector('img, svg')).toBeNull();
    expect(screen.queryByRole('button')).toBeNull();
  });
});

describe('ContactText', () => {
  it('lists the name, title, email and phone as plain lines with real links, and no cards or icons', () => {
    const { container } = render(<ContactText />);
    expect(screen.getByRole('heading', { level: 2, name: 'Media contact' })).toBeInTheDocument();
    expect(screen.getByText(MEDIA_CONTACT.name)).toBeInTheDocument();
    expect(screen.getByText(MEDIA_CONTACT.title)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: MEDIA_CONTACT.email })).toHaveAttribute('href', `mailto:${MEDIA_CONTACT.email}`);
    expect(screen.getByRole('link', { name: MEDIA_CONTACT.phone })).toHaveAttribute('href', 'tel:+914055550100');
    expect(container.querySelector('svg')).toBeNull();
    expect(container.querySelector('[class*="rounded"]')).toBeNull();
  });
});

describe('SideQuote', () => {
  const quote = RELEASES[0].quote;
  it('is the quote, the name and "Title at Organisation" as text: no card, band, avatar or border', () => {
    const { container } = render(<SideQuote quote={quote} />);
    expect(container.querySelector('blockquote')).toHaveTextContent(quote.text);
    expect(screen.getByText(quote.name)).toBeInTheDocument();
    expect(screen.getByText(`${quote.title} at ${quote.organisation}`)).toBeInTheDocument();
    expect(container.querySelector('img, svg')).toBeNull();
    expect(container.innerHTML).not.toMatch(/border-l-|bg-|rounded-|shadow/);
  });
});

describe('SideVideo', () => {
  it('is the browser player with controls and a plain-text caption', () => {
    const video = { src: '/media/testimonials/parent-reel.mp4', title: 'A title', caption: 'A caption.' };
    const { container } = render(<SideVideo video={video} />);
    const el = container.querySelector('video')!;
    expect(el).toHaveAttribute('controls');
    expect(el.querySelector('source')).toHaveAttribute('src', video.src);
    expect(screen.getByText('A caption.')).toBeInTheDocument();
    expect(screen.queryAllByRole('button')).toHaveLength(0);
  });
});
