import { render } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { TestimonialsSection, pickStories, HOME_STORY_IDS } from '@/components/shared/TestimonialsSection';

// The section's motion components register GSAP plugins on import, which needs window.matchMedia (absent in jsdom).
// The helper under test renders nothing, so GSAP is stubbed out.
vi.mock('gsap', () => ({ default: { registerPlugin: vi.fn() } }));
vi.mock('gsap/ScrollTrigger', () => ({ ScrollTrigger: {} }));
vi.mock('gsap/SplitText', () => ({ SplitText: {} }));
vi.mock('@gsap/react', () => ({ useGSAP: vi.fn() }));

vi.mock('@/components/shared/TestimonialRail', () => ({ TestimonialRail: () => null }));
vi.mock('@/components/shared/TestimonialCarousel', () => ({ TestimonialCarousel: () => null }));
vi.mock('@/components/shared/TextReveal', () => ({ TextReveal: ({ children }: { children: React.ReactNode }) => <h2>{children}</h2> }));

describe('TestimonialsSection background', () => {
  it('uses flat aqua when asked, and the Home gradient by default', () => {
    const { container, rerender } = render(<TestimonialsSection heading="H" tone="flat-aqua" />);
    expect((container.querySelector('section') as HTMLElement).getAttribute('style')).toContain('brand-subtle-bg');
    rerender(<TestimonialsSection heading="H" />);
    expect((container.querySelector('section') as HTMLElement).getAttribute('style')).toContain('rgb(248, 234, 242)');
  });
});

describe('pickStories', () => {
  it('returns the Home stories in the given order, videos and written together', () => {
    expect(pickStories(HOME_STORY_IDS).map((x) => x.id)).toEqual([...HOME_STORY_IDS]);
    expect(pickStories(['parent-reel', 'tejaswi']).map((x) => x.kind)).toEqual(['video', 'quote']);
  });
  it('throws on an unknown id so a typo cannot silently drop a card', () => {
    expect(() => pickStories(['nobody'])).toThrow('Unknown story: nobody');
  });
});
