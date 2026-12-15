import { cleanup, render } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { CoverPlaceholder } from '@/components/shared/CoverPlaceholder';

afterEach(cleanup);

describe('CoverPlaceholder', () => {
  it('draws a tinted cover with a white icon circle, hidden from screen readers, and lets the caller set the shape', () => {
    const { container } = render(<CoverPlaceholder tint="#ddf3f4" iconFg="#207d82" iconPath="M1 1h2" className="aspect-[16/9] w-full" />);
    const cover = container.querySelector('[data-cover="placeholder"]') as HTMLElement;
    expect(cover).not.toBeNull();
    expect(cover.getAttribute('aria-hidden')).toBe('true');
    expect(cover.style.backgroundColor).toBe('rgb(221, 243, 244)');
    expect(cover.className).toMatch(/aspect-\[16\/9\]/);
    expect(cover.querySelector('path')!.getAttribute('d')).toBe('M1 1h2');
    expect((cover.querySelector('svg') as SVGElement).style.color).toBe('rgb(32, 125, 130)');
  });
});
