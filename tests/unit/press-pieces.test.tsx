import { cleanup, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { MediaContactCards } from '@/components/pages/press/MediaContactCards';
import { PullQuote } from '@/components/pages/press/PullQuote';
import { ReleaseCard } from '@/components/pages/press/ReleaseCard';
import { MEDIA_CONTACT, RELEASES, formatReleaseDate } from '@/components/pages/press/content';
import { resolveThumbnail, KIND_LABEL } from '@/components/pages/press/thumbnail/resolve';

afterEach(cleanup);
const release = RELEASES[0];

describe('ReleaseCard', () => {
  it('is one link to the release, with the cover on top and the title, date, ID, excerpt and Read more under it', () => {
    const { container } = render(<ReleaseCard release={release} />);
    expect(screen.getAllByRole('link')).toHaveLength(1);
    expect(screen.getByRole('link')).toHaveAttribute('href', `/press/${release.slug}`);
    expect(screen.getByRole('heading', { level: 2, name: release.headline })).toBeInTheDocument();
    const time = container.querySelector('time')!;
    expect(time).toHaveAttribute('datetime', release.date);
    expect(time).toHaveTextContent(formatReleaseDate(release.date));
    expect(container.textContent, 'no reference number on the card').not.toMatch(/CB-\d{4}/);
    expect(screen.getByText(release.subheadline)).toBeInTheDocument();
    expect(screen.getByText('Read more')).toBeInTheDocument();
    const thumb = container.querySelector('[data-testid="press-thumbnail"]')!;
    expect(thumb).not.toBeNull();
    expect(container.querySelector('[data-cover="placeholder"]'), 'no placeholder cover any more').toBeNull();
    expect((thumb as HTMLElement).dataset.kind).toBe(resolveThumbnail(release).kind);
  });

  it('labels the type of release with a pill beside the date, as the blog cards label their audience', () => {
    const { container } = render(<ReleaseCard release={release} />);
    const label = KIND_LABEL[resolveThumbnail(release).kind];
    const pill = screen.getByText(label, { selector: 'span' });
    expect(pill.className).toContain('rounded-full');
    expect(container.querySelector('time')!.compareDocumentPosition(pill) & Node.DOCUMENT_POSITION_PRECEDING).toBeTruthy();
  });

  it('can use a lower heading level when it sits under a section heading', () => {
    render(<ReleaseCard release={release} as="h3" />);
    expect(screen.getByRole('heading', { level: 3, name: release.headline })).toBeInTheDocument();
  });
});

describe('MediaContactCards', () => {
  it('shows the contact in two info cards, with real email and phone links', () => {
    render(<MediaContactCards />);
    expect(screen.getByRole('link', { name: MEDIA_CONTACT.email })).toHaveAttribute('href', `mailto:${MEDIA_CONTACT.email}`);
    expect(screen.getByRole('link', { name: MEDIA_CONTACT.phone })).toHaveAttribute('href', 'tel:+914055550100');
    expect(screen.getByText(MEDIA_CONTACT.name)).toBeInTheDocument();
    expect(screen.getByText(MEDIA_CONTACT.title)).toBeInTheDocument();
  });
});

describe('PullQuote', () => {
  it('is a quote card like the home testimonials: opening mark, quote, name and role, with no button', () => {
    const { container } = render(<PullQuote quote={release.quote} />);
    expect(container.querySelector('blockquote')).toHaveTextContent(release.quote.text);
    expect(screen.getByText(release.quote.name)).toBeInTheDocument();
    expect(screen.getByText(`${release.quote.title} at ${release.quote.organisation}`)).toBeInTheDocument();
    expect(screen.queryByRole('button')).toBeNull();
    expect(within(container.querySelector('figure')!).queryByText('“', { selector: '[aria-hidden="true"]' })).not.toBeNull();
    expect(container.querySelector('figure')!.className).not.toMatch(/border-l-/);
  });
});
