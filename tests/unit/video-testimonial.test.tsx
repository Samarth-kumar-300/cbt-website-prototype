import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it } from 'vitest';
import { VideoTestimonialCard } from '@/components/shared/VideoTestimonialCard';
import { VIDEO_TESTIMONIAL } from '@/lib/testimonials';

afterEach(() => {
  cleanup();
  document.body.style.overflow = '';
});

describe('VideoTestimonialCard', () => {
  it('loads no video until the card is pressed', () => {
    render(<VideoTestimonialCard video={VIDEO_TESTIMONIAL} variant="grid" />);
    expect(document.querySelector('video')).toBeNull();
    expect(screen.getByRole('button', { name: /Watch now/ })).toBeInTheDocument();
  });

  it('opens the video in a dialog, locks page scroll, and Escape closes it and returns focus', async () => {
    const user = userEvent.setup();
    render(<VideoTestimonialCard video={VIDEO_TESTIMONIAL} variant="grid" />);
    const card = screen.getByRole('button', { name: /Watch now/ });
    await user.click(card);
    const dialog = screen.getByRole('dialog', { name: VIDEO_TESTIMONIAL.title });
    const video = dialog.querySelector('video')!;
    expect(video).toHaveAttribute('src', VIDEO_TESTIMONIAL.src);
    expect(video).toHaveAttribute('controls');
    expect(video).toHaveAttribute('poster', VIDEO_TESTIMONIAL.poster);
    expect(screen.getByRole('button', { name: 'Close video' })).toHaveFocus();
    expect(document.body.style.overflow).toBe('hidden');
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(document.querySelector('video')).toBeNull();
    expect(document.body.style.overflow).toBe('');
    expect(card).toHaveFocus();
  });

  it('closes with the close button', async () => {
    const user = userEvent.setup();
    render(<VideoTestimonialCard video={VIDEO_TESTIMONIAL} variant="slide" />);
    await user.click(screen.getByRole('button', { name: /Watch now/ }));
    await user.click(screen.getByRole('button', { name: 'Close video' }));
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('shows the speaker on the wide card only', () => {
    const { unmount } = render(<VideoTestimonialCard video={VIDEO_TESTIMONIAL} variant="grid" />);
    expect(screen.getByText(VIDEO_TESTIMONIAL.name)).toBeInTheDocument();
    unmount();
    render(<VideoTestimonialCard video={VIDEO_TESTIMONIAL} variant="slide" />);
    expect(screen.queryByText(VIDEO_TESTIMONIAL.name)).toBeNull();
  });
});
