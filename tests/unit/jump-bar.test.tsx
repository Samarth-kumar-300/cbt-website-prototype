import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { JumpBar } from '@/components/pages/testimonials/JumpBar';

afterEach(cleanup);

describe('JumpBar', () => {
  it('links each group by anchor', () => {
    render(<JumpBar links={[{ id: 'parents', label: 'Parents' }, { id: 'schools', label: 'Schools' }]} />);
    const nav = screen.getByRole('navigation', { name: 'Jump to a group' });
    expect(nav).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Parents' })).toHaveAttribute('href', '#parents');
    expect(screen.getByRole('link', { name: 'Schools' })).toHaveAttribute('href', '#schools');
  });
  it('renders nothing when there is only one group', () => {
    const { container } = render(<JumpBar links={[{ id: 'parents', label: 'Parents' }]} />);
    expect(container).toBeEmptyDOMElement();
  });
});
