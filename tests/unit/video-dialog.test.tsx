import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { VideoDialog } from '@/components/shared/VideoDialog';

afterEach(() => {
  cleanup();
  document.body.style.overflow = '';
});

describe('VideoDialog', () => {
  it('says so in plain words when the video fails to load', () => {
    render(<VideoDialog src="/missing.mp4" poster="/p.webp" title="Swathi, Parent" onClose={() => {}} />);
    expect(screen.queryByRole('alert')).toBeNull();
    fireEvent.error(document.querySelector('video')!);
    expect(screen.getByRole('alert')).toHaveTextContent('This video isn’t loading. Check your connection and try again.');
  });
  it('keeps the video short enough that the close button stays on screen in landscape', () => {
    render(<VideoDialog src="/v.mp4" poster="/p.webp" title="t" onClose={() => {}} />);
    const panel = screen.getByRole('dialog');
    expect(panel.className).toContain('100svh');
  });
});
