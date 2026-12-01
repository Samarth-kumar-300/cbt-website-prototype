import '@testing-library/jest-dom/vitest';
import { afterEach, vi } from 'vitest';
import { cleanup } from '@testing-library/react';

// next/font/google only runs inside the Next compiler; in unit tests it just needs to hand back a class name.
vi.mock('next/font/google', () => {
  const font = () => ({ className: '', variable: '', style: { fontFamily: 'sans-serif' } });
  return { Google_Sans_Flex: font, Inter: font, Nunito: font, Open_Sans: font };
});

vi.mock('next/font/local', () => ({ default: () => ({ className: '', variable: '', style: { fontFamily: 'sans-serif' } }) }));

afterEach(cleanup);

// jsdom does not implement media playback. These stand-ins record calls and fire the same play and pause
// events a browser would, so components that react to them (voice notes) can be tested.
if (typeof HTMLMediaElement !== 'undefined') {
  const playing = new WeakSet<HTMLMediaElement>();
  HTMLMediaElement.prototype.play = vi.fn(function (this: HTMLMediaElement) {
    playing.add(this);
    this.dispatchEvent(new Event('play'));
    return Promise.resolve();
  });
  HTMLMediaElement.prototype.pause = vi.fn(function (this: HTMLMediaElement) {
    if (playing.delete(this)) this.dispatchEvent(new Event('pause'));
  });
}
