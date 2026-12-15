import { cleanup, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { AboutPanel } from '@/components/pages/press/AboutPanel';
import { CheckList } from '@/components/pages/press/CheckList';
import { NextStepLinks } from '@/components/pages/press/NextStepLinks';
import { PullQuote } from '@/components/pages/press/PullQuote';
import { ReleaseHighlights } from '@/components/pages/press/ReleaseHighlights';
import { ScheduleRail } from '@/components/pages/press/ScheduleRail';
import { BOILERPLATE, RELEASES } from '@/components/pages/press/content';

afterEach(cleanup);

describe('ReleaseHighlights', () => {
  const items = [
    { value: '4', label: 'Live sessions' },
    { value: '45 min', label: 'Each, with questions' },
    { value: 'Free', label: 'For parents' },
  ];
  it('shows each key fact as a big figure over a small label, in the tinted strip the case studies use', () => {
    const { container } = render(<ReleaseHighlights items={items} />);
    const list = container.querySelector('ul')!;
    expect(list.className).toContain('bg-brand-subtle-bg');
    expect(list.className).toContain('sm:grid-cols-3');
    const rows = within(list).getAllByRole('listitem');
    expect(rows).toHaveLength(3);
    items.forEach((it, i) => {
      expect(within(rows[i]).getByText(it.value)).toBeInTheDocument();
      expect(within(rows[i]).getByText(it.label)).toBeInTheDocument();
    });
  });
});

describe('ScheduleRail', () => {
  const steps = [
    { kicker: 'January 14, 2027', title: 'Early communication at home' },
    { kicker: 'January 21, 2027', title: 'Daily routines that last' },
  ];
  it('is a numbered list with a node, a date and a title for each step, like the journey rail', () => {
    const { container } = render(<ScheduleRail steps={steps} />);
    const list = container.querySelector('ol')!;
    const rows = within(list).getAllByRole('listitem');
    expect(rows).toHaveLength(2);
    steps.forEach((s, i) => {
      expect(rows[i]).toHaveTextContent(String(i + 1));
      expect(within(rows[i]).getByText(s.kicker)).toBeInTheDocument();
      expect(within(rows[i]).getByText(s.title)).toBeInTheDocument();
    });
    expect(container.querySelectorAll('[data-node]')).toHaveLength(2);
  });
  it('draws the connecting line between steps only, not after the last one', () => {
    const { container } = render(<ScheduleRail steps={steps} />);
    expect(container.querySelectorAll('[data-track]')).toHaveLength(1);
  });
});

describe('CheckList', () => {
  it('shows every item with the pricing page tick, in a tinted panel', () => {
    const { container } = render(<CheckList items={['One', 'Two', 'Three']} />);
    expect(container.querySelector('ul')!.className).toContain('bg-brand-subtle-bg');
    const rows = screen.getAllByRole('listitem');
    expect(rows).toHaveLength(3);
    for (const r of rows) expect(r.querySelector('svg')).not.toBeNull();
  });
});

describe('NextStepLinks', () => {
  it('shows the links as the library CTA buttons: the first solid, the others outline, each with an arrow', () => {
    render(<NextStepLinks links={[{ label: 'Read our research', href: '/research' }, { label: 'See how it works', href: '/therapy-centres' }]} />);
    const first = screen.getByRole('link', { name: 'Read our research' });
    const second = screen.getByRole('link', { name: 'See how it works' });
    expect(first).toHaveAttribute('href', '/research');
    expect(first.className).toContain('bg-brand-teal');
    expect(first.className).toContain('rounded-full');
    expect(second.className).toContain('border-brand-teal');
    expect(second.className).not.toContain('bg-brand-teal ');
    expect(first.querySelector('svg')).not.toBeNull();
    expect(second.querySelector('svg')).not.toBeNull();
  });
  it('opens external links safely in a new tab and internal ones in the same tab', () => {
    render(<NextStepLinks links={[{ label: 'Inside', href: '/research' }, { label: 'Outside', href: 'https://example.org/page' }]} />);
    expect(screen.getByRole('link', { name: 'Inside' })).not.toHaveAttribute('target');
    const outside = screen.getByRole('link', { name: 'Outside' });
    expect(outside).toHaveAttribute('target', '_blank');
    expect(outside).toHaveAttribute('rel', 'noopener noreferrer');
  });
});

describe('AboutPanel', () => {
  it('shows the boilerplate under the About heading, with no button', () => {
    const { container } = render(<AboutPanel />);
    expect(screen.getByRole('heading', { level: 2, name: 'About CognitiveBotics' })).toBeInTheDocument();
    expect(screen.getByText(BOILERPLATE)).toBeInTheDocument();
    expect(screen.queryByRole('button')).toBeNull();
    expect(container.querySelector('img'), 'no logo in the About section').toBeNull();
    expect(container.querySelector('#about')).not.toBeNull();
  });
});

describe('PullQuote', () => {
  it('is the library QuoteCard: the quote, the name, the role and an initials avatar when there is no photo', () => {
    const quote = RELEASES[1].quote;
    const { container } = render(<PullQuote quote={quote} />);
    expect(container.querySelector('figure blockquote')).toHaveTextContent(quote.text);
    expect(screen.getByText(quote.name)).toBeInTheDocument();
    expect(screen.getByText(`${quote.title} at ${quote.organisation}`)).toBeInTheDocument();
    expect(container.querySelector('img')).toBeNull();
    expect(screen.getByText('RN')).toBeInTheDocument();
  });
});
