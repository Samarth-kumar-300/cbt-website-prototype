import type { ThumbnailArt } from '../content';

/**
 * The four mascot images the site already has, and where each sits. `width` is in cqw, `right` and `bottom` are the offsets from
 * the poster's edges (a negative bottom lets the frame crop the figure, which gives it energy). Every figure starts at least GEOMETRY.artMinLeft
 * from the left, so it never reaches the text zone, and fills at least 55% of the poster height. `w` and `h` are the file's own pixel size.
 */
export type MascotArt = { src: string; w: number; h: number; width: number; right: number; bottom: number; sizes: string };

export const MASCOTS: Partial<Record<ThumbnailArt, MascotArt>> = {
  plane: { src: '/images/contact-us/contact-hero.webp', w: 2664, h: 2356, width: 47, right: 1, bottom: -3, sizes: '230px' },
  wave: { src: '/images/nav/mascot-waving.webp', w: 439, h: 520, width: 36, right: 6, bottom: -5, sizes: '200px' },
  reading: { src: '/images/therapy-centres/clinical-mascot-v2.webp', w: 1000, h: 651, width: 49, right: -2, bottom: -1, sizes: '250px' },
  family: { src: '/images/games/hero-child-and-mascot-v2.webp', w: 7086, h: 7470, width: 42, right: 3, bottom: -3, sizes: '210px' },
};

/** The quiet brand mark used when a release has nothing to show. */
export const PLAIN_MARK = { src: '/brand/symbol.svg', w: 601, h: 544, width: 30, right: 7, bottom: 6 } as const;
/** A supplied photo fills this much of the right side and fades into the surface on its left edge. */
export const PHOTO_WIDTH = 46;
